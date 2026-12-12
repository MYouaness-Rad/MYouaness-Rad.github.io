import { z } from "zod"
import { modelPlan } from "../../lib/commands/contract"

const readTools = [
  { type: "function", name: "searchPortfolio", description: "Find public portfolio records by keyword", strict: true,
    parameters: { type: "object", properties: { query: { type: "string" } }, required: ["query"], additionalProperties: false } },
  { type: "function", name: "getPortfolio", description: "Retrieve records for a public portfolio collection", strict: true,
    parameters: { type: "object", properties: { collection: { type: "string", enum: ["projects", "experience", "skills", "education", "certifications"] } },
      required: ["collection"], additionalProperties: false } },
  { type: "function", name: "compareExperience", description: "Count projects and roles using two technologies", strict: true,
    parameters: { type: "object", properties: { first: { type: "string" }, second: { type: "string" } },
      required: ["first", "second"], additionalProperties: false } },
]

const providerOutput = modelPlan.extend({
  actions: z.array(z.object({ name: z.string(), argsJson: z.string().max(500) }).strict()).max(4),
}).strict()
const providerResponse = z.object({
  status: z.literal("completed"),
  output: z.array(z.record(z.unknown())),
  output_text: z.string().optional(),
  usage: z.object({ input_tokens: z.number(), output_tokens: z.number() }).optional(),
})

export type Provider = (request: {
  instructions: string
  input: Record<string, unknown>[]
  allowReads: boolean
  signal: AbortSignal
}) => Promise<{
  output: Record<string, unknown>[]
  plan?: z.infer<typeof modelPlan>
  usage?: { input_tokens: number; output_tokens: number }
}>

export function createOpenAIProvider(key: string, model: string): Provider {
  return async ({ instructions, input, allowReads, signal }) => {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model, instructions, input, store: false, reasoning: { effort: "none" },
        max_output_tokens: 700,
        ...(allowReads ? { tools: readTools, parallel_tool_calls: false } : {}),
        text: { format: { type: "json_schema", name: "portfolio_response", strict: true, schema: {
          type: "object",
          properties: {
            message: { type: "string" },
            itemIds: { type: "array", items: { type: "string" } },
            actions: {
              type: "array", items: { type: "object", properties: { name: { type: "string" }, argsJson: { type: "string" } },
                required: ["name", "argsJson"], additionalProperties: false },
            },
          },
          required: ["message", "itemIds", "actions"], additionalProperties: false,
        } } },
      }),
      signal,
    })
    if (!response.ok) {
      await response.body?.cancel()
      throw new Error("provider_unavailable")
    }
    const data = providerResponse.parse(await response.json())
    if (data.output.some(item => item.type === "function_call")) return { output: data.output, usage: data.usage }

    const text = data.output_text ?? data.output.flatMap(item => item.type === "message" && Array.isArray(item.content)
      ? item.content.map(part => part?.type === "output_text" && typeof part.text === "string" ? part.text : "")
      : []).join("")
    if (!text) throw new Error("provider_refusal")
    const plan = providerOutput.parse(JSON.parse(text))
    return {
      output: data.output,
      plan: modelPlan.parse({ ...plan, actions: plan.actions.map(action => ({ name: action.name, args: JSON.parse(action.argsJson) })) }),
      usage: data.usage,
    }
  }
}

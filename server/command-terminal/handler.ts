import { randomUUID } from "node:crypto"
import { commandEvent, commandRequest, type PortfolioItem } from "../../lib/commands/contract"
import { orchestrate } from "./orchestrator"
import { createOpenAIProvider, type Provider } from "./provider"
import { checkQuota } from "./quota"

type Dependencies = { provider?: Provider; quota?: typeof checkQuota }

export function createCommandHandler(catalog: PortfolioItem[], dependencies: Dependencies = {}) {
  return async (request: Request): Promise<Response> => {
    const id = randomUUID()
    const started = Date.now()
    const origin = request.headers.get("origin")
    const allowed = (process.env.COMMAND_ALLOWED_ORIGINS ?? "").split(",").map(value => value.trim())
    const headers = new Headers({ Vary: "Origin", "Cache-Control": "no-store", "X-Request-ID": id })
    if (origin && allowed.includes(origin)) {
      headers.set("Access-Control-Allow-Origin", origin)
      headers.set("Access-Control-Allow-Methods", "POST, OPTIONS")
      headers.set("Access-Control-Allow-Headers", "Content-Type")
    } else {
      return new Response(null, { status: 403, headers })
    }
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers })
    if (request.method !== "POST") return new Response(null, { status: 405, headers })
    if (process.env.COMMAND_AI_ENABLED !== "true" || (!dependencies.provider && !process.env.OPENAI_API_KEY)) {
      return new Response(null, { status: 503, headers })
    }
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return new Response(null, { status: 415, headers })
    }
    if (Number(request.headers.get("content-length")) > 8192) return new Response(null, { status: 413, headers })
    const controller = new AbortController()
    const abortSignals = AbortSignal as typeof AbortSignal & { any(signals: AbortSignal[]): AbortSignal }
    const signal = abortSignals.any([controller.signal, request.signal, AbortSignal.timeout(20_000)])
    const reader = request.body?.getReader()
    let body = ""
    let size = 0
    try {
      const decoder = new TextDecoder("utf-8", { fatal: true })
      while (reader) {
        signal.throwIfAborted()
        const { done, value } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > 8192) return new Response(null, { status: 413, headers })
        body += decoder.decode(value, { stream: true })
      }
      body += decoder.decode()
    } catch {
      return new Response(null, { status: 400, headers })
    } finally {
      await reader?.cancel().catch(() => {})
      reader?.releaseLock()
    }
    let parsed: ReturnType<typeof commandRequest.safeParse>
    try {
      parsed = commandRequest.safeParse(JSON.parse(body))
    } catch {
      return new Response(null, { status: 400, headers })
    }
    if (!parsed.success) return new Response(null, { status: 400, headers })
    const input = parsed.data
    const ip = request.headers.get("x-vercel-forwarded-for")
    if (!ip && !dependencies.quota) return new Response(null, { status: 503, headers })
    try {
      if (!await (dependencies.quota ?? checkQuota)(ip ?? "test", input.session, signal)) {
        headers.set("Retry-After", "60")
        return new Response(null, { status: 429, headers })
      }
    } catch {
      return new Response(null, { status: 503, headers })
    }

    const provider = dependencies.provider ?? createOpenAIProvider(process.env.OPENAI_API_KEY!, process.env.COMMAND_MODEL || "gpt-6-luna")
    const encoder = new TextEncoder()
    const stream = new ReadableStream<Uint8Array>({
      async start(output) {
        function send(value: unknown) {
          if (!controller.signal.aborted && !request.signal.aborted) {
            output.enqueue(encoder.encode(JSON.stringify(commandEvent.parse(value)) + "\n"))
          }
        }
        try {
          send({ type: "status", message: "Checking portfolio context…" })
          const reply = await orchestrate(input, catalog, provider, signal, message => send({ type: "status", message }))
          signal.throwIfAborted()
          send({ type: "result", result: reply.result, actions: reply.actions })
          send({ type: "done" })
          console.info({ event: "portfolio_command", id, status: "ok", elapsedMs: Date.now() - started, tokens: reply.tokens, tools: reply.tools })
        } catch {
          send({ type: "error", message: signal.aborted ? "The AI command timed out or was cancelled." : "The AI could not complete the command. Try again or type help." })
          console.info({ event: "portfolio_command", id, status: signal.aborted ? "aborted" : "failed", elapsedMs: Date.now() - started })
        } finally {
          if (!controller.signal.aborted) output.close()
        }
      },
      cancel() { controller.abort() },
    })
    headers.set("Content-Type", "application/x-ndjson; charset=utf-8")
    headers.set("X-Content-Type-Options", "nosniff")
    return new Response(stream, { headers })
  }
}

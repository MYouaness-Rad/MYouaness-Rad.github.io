import { z } from "zod"
import { commandEvent, commandRequest, type ToolResult } from "./contract"
import { validateProposals } from "./registry"

export const commandApiUrl = process.env.NEXT_PUBLIC_COMMAND_API_URL

export async function requestCommand(
  input: z.infer<typeof commandRequest>,
  signal: AbortSignal,
  onStatus: (message: string) => void,
) {
  if (!commandApiUrl) throw new Error("AI is unavailable. Type help for local commands.")
  const body = JSON.stringify(commandRequest.parse(input))
  if (new TextEncoder().encode(body).length > 8192) throw new Error("This command is too large. Try a shorter request.")
  const response = await fetch(commandApiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
    credentials: "omit", body, signal,
  })
  if (response.status === 429) throw new Error("AI usage limit reached. Local commands are still available.")
  if (!response.ok || !response.body || !response.headers.get("content-type")?.includes("application/x-ndjson")) {
    throw new Error("AI is unavailable. Type help for local commands.")
  }
  let result: { data: ToolResult; actions: ReturnType<typeof validateProposals> } | undefined
  let complete = false
  let pending = ""
  function handleLine(line: string) {
    if (!line.trim()) return
    if (complete) throw new Error("The AI response ended unexpectedly.")
    const event = commandEvent.parse(JSON.parse(line))
    switch (event.type) {
      case "status": onStatus(event.message); break
      case "error": throw new Error(event.message)
      case "result":
        if (result) throw new Error("The AI returned more than one result.")
        result = { data: event.result, actions: validateProposals(event.actions) }
        break
      case "done": complete = true; break
    }
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      pending += value
      if (pending.length > 100_000) throw new Error("The AI response exceeded its size limit.")
      const lines = pending.split("\n")
      pending = lines.pop() ?? ""
      lines.forEach(handleLine)
    }
    handleLine(pending)
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
  if (!complete || !result) throw new Error("The AI did not return a complete response. Please try again.")
  return result
}

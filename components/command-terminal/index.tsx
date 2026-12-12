"use client"

import { useCompactWorkspace } from "@/hooks/useCompactWorkspace"
import { useVisibleViewport } from "@/hooks/useVisibleViewport"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { ChevronRight, Maximize2, Minimize2, Terminal, X } from "lucide-react"
import { useWorkspace } from "@/context/WorkspaceContext"
import { requestCommand, commandApiUrl } from "@/lib/commands/client"
import { parseCommand } from "@/lib/commands/parser"
import { getTool } from "@/lib/commands/registry"
import { type PortfolioItem, type ToolCall, type ToolResult } from "@/lib/commands/contract"
import CommandResult from "./CommandResult"

const help = "Local commands\nls [collection] · open <section or project> · close-project <slug>\nfilter projects|experience <technology> · search <phrase> · compare <technology> vs <technology> · clear-filters\ntheme <name> · accent <name> · sidebar show|hide\ncontact · resume · external <destination> · back · undo · reset-workspace"

type Entry = { id: number; command?: string; result?: ToolResult; error?: boolean }
type Pending = { actions: ToolCall[]; action: ToolCall; before: ReturnType<ReturnType<typeof useWorkspace>["snapshot"]> }

export default function CommandTerminal() {
  const workspace = useWorkspace()
  const latest = useRef(workspace)
  latest.current = workspace
  const inputRef = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const active = useRef<AbortController | null>(null)
  const sequence = useRef(0)
  const session = useRef("")
  const recent = useRef<{ command: string; summary: string }[]>([])
  const resultIds = useRef<string[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [input, setInput] = useState("")
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")
  const [pending, setPending] = useState<Pending | null>(null)
  const [retry, setRetry] = useState<string | null>(null)
  const mobile = useCompactWorkspace()
  const viewport = useVisibleViewport(mobile && workspace.terminal.open)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (element.open) element.close()
    if (workspace.terminal.open) {
      if (mobile) element.showModal()
      else element.show()
      inputRef.current?.focus()
    } else {
      active.current?.abort()
      setPending(previous => {
        if (previous) latest.current.remember(previous.before)
        return null
      })
    }
  }, [mobile, workspace.terminal.open])

  useEffect(() => {
    const element = log.current
    if (element) element.scrollTop = element.scrollHeight
  }, [entries, pending, status])

  useEffect(() => () => active.current?.abort(), [])

  function append(entry: Omit<Entry, "id">) {
    const id = ++sequence.current
    setEntries(previous => [...previous.slice(-59), { ...entry, id }])
  }

  function report(result: ToolResult) {
    append({ result })
    if (result.items) resultIds.current = result.items.slice(0, 20).map(item => item.id)
  }

  function cancel() {
    active.current?.abort()
    if (pending) {
      latest.current.remember(pending.before)
      setPending(null)
      append({ result: { message: "Pending actions cancelled." } })
    }
  }

  function close() {
    cancel()
    workspace.closeTerminal()
  }

  async function run(actions: ToolCall[], controller: AbortController, before: Pending["before"], approved = false) {
    for (const [index, action] of actions.entries()) {
      controller.signal.throwIfAborted()
      const tool = getTool(action.name)
      if (tool.confirmation && !(approved && index === 0)) {
        setPending({ actions: actions.slice(index + 1), action, before })
        return
      }
      const result = tool.output.parse(await latest.current.execute(action, controller.signal))
      controller.signal.throwIfAborted()
      report(result)
    }
    latest.current.remember(before)
  }

  async function perform(command: string) {
    const value = command.trim()
    if (!value || active.current || pending) return
    const controller = new AbortController()
    const before = latest.current.snapshot()
    active.current = controller
    setBusy(true)
    setRetry(null)
    setInput("")
    setHistory(previous => [...previous.filter(entry => entry !== value).slice(-49), value])
    setHistoryIndex(-1)
    append({ command: value })
    let canRetry = false
    try {
      const parsed = parseCommand(value)
      if (parsed.kind === "help") report({ message: help })
      if (parsed.kind === "error") append({ error: true, result: { message: parsed.message } })
      if (parsed.kind === "actions") await run(parsed.actions, controller, before)
      if (parsed.kind === "ai") {
        canRetry = true
        if (!session.current) {
          try {
            session.current = sessionStorage.getItem("portfolio.command-session") || crypto.randomUUID()
            sessionStorage.setItem("portfolio.command-session", session.current)
          } catch {
            session.current = crypto.randomUUID()
          }
        }
        const context = latest.current.getContext(resultIds.current)
        const location = window.location.href
        const revision = latest.current.revision()
        setStatus("Reviewing your command…")
        const response = await requestCommand({
          version: 1, session: session.current, command: value, context, history: recent.current,
        }, controller.signal, setStatus)
        controller.signal.throwIfAborted()
        if (response.actions.length && (location !== window.location.href || revision !== latest.current.revision() ||
          JSON.stringify(context) !== JSON.stringify(latest.current.getContext(resultIds.current)))) {
          throw new Error("The workspace changed while this command was running. Retry with the current view.")
        }
        report(response.data)
        recent.current = [...recent.current.slice(-5), { command: value.slice(0, 300), summary: response.data.message.slice(0, 300) }]
        canRetry = false
        await run(response.actions, controller, before)
      }
    } catch (error) {
      latest.current.remember(before)
      append({ error: true, result: { message: controller.signal.aborted ? "Command cancelled." : error instanceof Error ? error.message : "The command failed." } })
      if (canRetry && commandApiUrl && !controller.signal.aborted) setRetry(value)
    } finally {
      active.current = null
      setBusy(false)
      setStatus("")
    }
  }

  async function confirm(approved: boolean) {
    if (!pending || active.current) return
    const next = pending
    setPending(null)
    if (!approved) {
      latest.current.remember(next.before)
      append({ result: { message: "Pending actions declined." } })
      inputRef.current?.focus()
      return
    }
    const controller = new AbortController()
    active.current = controller
    setBusy(true)
    try {
      await run([next.action, ...next.actions], controller, next.before, true)
    } catch (error) {
      latest.current.remember(next.before)
      append({ error: true, result: { message: controller.signal.aborted ? "Command cancelled." : error instanceof Error ? error.message : "The action failed." } })
    } finally {
      setBusy(false)
      active.current = null
      inputRef.current?.focus()
    }
  }

  function onHistory(event: KeyboardEvent<HTMLInputElement>) {
    if (!history.length || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return
    event.preventDefault()
    const index = historyIndex < 0 ? history.length : historyIndex
    const next = Math.min(history.length, Math.max(0, index + (event.key === "ArrowUp" ? -1 : 1)))
    setHistoryIndex(next)
    setInput(history[next] ?? "")
  }

  function openItem(item: PortfolioItem) {
    workspace.setHighlight(item.id)
    if (item.slug) workspace.openProject(item.slug)
    else {
      const section = item.kind === "skills" ? "technologies" : item.kind
      workspace.navigate(`/#${["experience", "education", "certifications"].includes(item.kind) ? item.id : section}`)
    }
    if (mobile) close()
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    void perform(input)
  }

  return (
    <dialog
      ref={dialog}
      id="command-terminal-panel"
      aria-labelledby="command-terminal-title"
      onCancel={event => { event.preventDefault(); close() }}
      onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); close() } }}
      style={mobile
        ? { height: viewport?.height, top: viewport?.top }
        : workspace.terminal.maximized
          ? { flex: 1, minHeight: 0 }
          : { height: `min(${workspace.settings.height}px, 65dvh)` }}
      className="command-terminal bg-[var(--terminal-bg)] text-[var(--vscode-text)]"
    >
      {!mobile && !workspace.terminal.maximized && <div
        role="separator" aria-label="Resize terminal" aria-orientation="horizontal"
        aria-valuemin={180} aria-valuemax={700} aria-valuenow={workspace.settings.height}
        tabIndex={0} className="h-2 shrink-0 cursor-ns-resize touch-none"
        onKeyDown={event => {
          if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return
          event.preventDefault()
          workspace.setHeight(workspace.settings.height + (event.key === "ArrowUp" ? 24 : -24))
        }}
        onPointerDown={event => {
          event.preventDefault()
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            workspace.setHeight(dialog.current!.getBoundingClientRect().bottom - event.clientY)
          }
        }}
      />}
      <div className="workspace-terminal-header">
        <h2 id="command-terminal-title" className="flex min-w-0 items-center gap-2 font-mono text-sm">
          <Terminal aria-hidden="true" size={16} className="text-[var(--workspace-accent-text)]" />
          Command Terminal
        </h2>
        <div className="flex items-center gap-3">
          {!mobile && <button type="button" className="workspace-action workspace-icon-action" aria-label={workspace.terminal.maximized ? "Restore terminal" : "Maximize terminal"} onClick={workspace.setMaximized}>
            {workspace.terminal.maximized ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>}
          <button type="button" className="workspace-action workspace-icon-action" aria-label="Close terminal" onClick={close}><X size={20} /></button>
        </div>
      </div>
      <div ref={log} role="log" aria-label="Command output" aria-live="polite" className="min-h-0 flex-1 space-y-2 overflow-auto px-4 py-3 text-sm">
        {!entries.length && <p className="text-[var(--vscode-text-muted)]">
          {commandApiUrl ? "Ask about the portfolio or type help for local commands." : "Type help for local commands."}
        </p>}
        {entries.map(entry => (
          <div key={entry.id} className={entry.error ? "text-[var(--vscode-error)]" : undefined}>
            {entry.command && <p className="break-words font-mono text-[var(--workspace-accent-text)]">› {entry.command}</p>}
            {entry.result && <CommandResult result={entry.result} onOpen={openItem} />}
          </div>
        ))}
        {pending && <div className="flex flex-wrap items-center gap-3 border border-[var(--vscode-border)] p-3">
          <p>{getTool(pending.action.name).description}{pending.action.name === "openExternal" ? ` · ${pending.action.args.link}` : ""}?</p>
          <button type="button" className="workspace-primary rounded px-2 py-1" onClick={() => void confirm(true)}>Confirm</button>
          <button type="button" onClick={() => void confirm(false)}>Decline</button>
        </div>}
        {status && <p role="status">{status}</p>}
        {retry && <button type="button" className="underline" onClick={() => void perform(retry)}>Retry</button>}
      </div>
      <div className="shrink-0 border-t border-[var(--vscode-border)] px-4 py-2">
        {!busy && !pending && <div className="workspace-terminal-suggestions">
          {["help", workspace.filters.projects || workspace.filters.experience ? "clear-filters" : "ls projects", workspace.getContext([]).project ? "back" : "open experience"].map(value =>
            <button key={value} type="button" className="workspace-action" onClick={() => void perform(value)}>{value}</button>
          )}
        </div>}
        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <ChevronRight aria-hidden="true" size={16} className="shrink-0 text-[var(--workspace-accent-text)]" />
          <input ref={inputRef} aria-label="Command" autoComplete="off" spellCheck={false} maxLength={1500}
            className="min-w-0 flex-1 bg-transparent py-1 font-mono text-base"
            placeholder="Enter a command" value={input} onChange={event => setInput(event.target.value)} onKeyDown={onHistory} />
          {busy
            ? <button type="button" className="workspace-action workspace-terminal-run" onClick={cancel}>Cancel</button>
            : <button type="submit" className="workspace-primary workspace-terminal-run disabled:opacity-50" disabled={!input.trim() || !!pending}>Run</button>}
        </form>
      </div>
    </dialog>
  )
}

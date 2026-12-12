"use client"

import { useWorkspace } from "@/context/WorkspaceContext"
import { accents } from "@/lib/commands/contract"

export default function WorkspaceSettings() {
  const workspace = useWorkspace()

  return (
    <div className="space-y-3 border-b border-[var(--vscode-border)] p-3 text-sm">
      <h2 className="font-medium">Workspace settings</h2>
      <label className="flex items-center justify-between gap-2">Accent
        <select className="rounded border border-[var(--vscode-border)] bg-[var(--vscode-tab)] p-1" value={workspace.settings.accent}
          onChange={event => {
            const value = accents.find(option => option === event.target.value)
            if (value) void workspace.execute({ name: "setAccentColor", args: { accent: value } })
          }}>
          {accents.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="flex items-center justify-between gap-2">Terminal shortcut
        <select className="rounded border border-[var(--vscode-border)] bg-[var(--vscode-tab)] p-1" value={workspace.settings.shortcut}
          onChange={event => workspace.setShortcut(event.target.value)}>
          <option value="Backquote">Ctrl/⌘ + `</option>
          <option value="Digit9">Ctrl/⌘ + 9</option>
          <option value="">Off</option>
        </select>
      </label>
    </div>
  )
}

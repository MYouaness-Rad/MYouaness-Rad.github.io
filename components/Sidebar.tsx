"use client"

import { Blocks, Files, GitBranch, Search, Settings, Terminal } from "lucide-react"
import { useExplorer } from "@/context/ExplorerContext"
import { useWorkspace } from "@/context/WorkspaceContext"

export const workspacePanels = [
  { id: "explorer", label: "Explorer", Icon: Files },
  { id: "git", label: "Source Control", Icon: GitBranch },
  { id: "extensions", label: "Extensions", Icon: Blocks },
  { id: "settings", label: "Settings", Icon: Settings },
]

export default function Sidebar({ onSearch }: { onSearch: () => void }) {
  const { isOpen, activeTab, openExplorer, closeExplorer } = useExplorer()
  const workspace = useWorkspace()

  return (
    <nav className="workspace-activity" aria-label="Workspace tools">
      {workspacePanels.map(({ id, label, Icon }) => {
        const active = isOpen && activeTab === id
        return (
          <button key={id} type="button" className="workspace-action workspace-icon-action"
            aria-label={label} title={label} aria-pressed={active} aria-controls={isOpen ? "workspace-panel" : undefined}
            onClick={() => active ? closeExplorer() : openExplorer(id)}>
            <Icon size={20} aria-hidden="true" />
          </button>
        )
      })}
      <button type="button" className="workspace-action workspace-icon-action" onClick={onSearch} aria-label="Quick Open" title="Quick Open">
        <Search size={19} aria-hidden="true" />
      </button>
      <button type="button" className="workspace-action workspace-icon-action workspace-activity-terminal" onClick={workspace.openTerminal} aria-label="Open Command Terminal" title="Command Terminal" aria-expanded={workspace.terminal.open}>
        <Terminal size={20} aria-hidden="true" />
      </button>
    </nav>
  )
}

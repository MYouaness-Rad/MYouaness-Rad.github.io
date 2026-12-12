"use client"

import { Files, GitBranch, LogIn, Search, Settings, Terminal, X } from "lucide-react"
import { useExplorer } from "@/context/ExplorerContext"
import { useWorkspace } from "@/context/WorkspaceContext"
import { useStatusBar } from "@/context/StatusBarContext"
import { useAuth } from "@/context/AuthContext"
import TerminalWindow from "./TerminalWindow"

export default function StatusBar({ onSearch }: { onSearch: () => void }) {
  const { status, setStatus, terminalOpen, closeTerminal, terminalCommands, addCommand } = useStatusBar()
  const { isAuthenticated, openAuthTerminal } = useAuth()
  const workspace = useWorkspace()
  const { isOpen, openExplorer } = useExplorer()
  const adminLabel = isAuthenticated ? "Admin" : "Sign In"
  const AdminIcon = isAuthenticated ? Settings : LogIn
  const idle = status === "Ready for next challenge"

  return (
    <>
      {terminalOpen && <TerminalWindow commands={terminalCommands} isProcessing={false} onClose={closeTerminal}
        cursorBlinkSpeed={400} height="h-64" title="Shortcut Terminal" autoCloseAfter={0} inputEnabled onCommand={addCommand} />}
      <footer id="app-status-bar" className="workspace-status">
        <div className="workspace-status-message" data-idle={idle}>
          <span className="workspace-status-branch"><GitBranch aria-hidden="true" size={15} /> main</span>
          <span className="workspace-status-text" role="status">{status}</span>
          {!idle && <button type="button" className="workspace-action workspace-icon-action" onClick={() => setStatus("Ready for next challenge")} aria-label="Dismiss message"><X aria-hidden="true" size={15} /></button>}
        </div>
        <nav className="workspace-status-actions" aria-label="Workspace actions">
          <button type="button" className="workspace-action workspace-compact-control" onClick={() => openExplorer("explorer")} aria-expanded={isOpen} aria-haspopup="dialog">
            <Files aria-hidden="true" size={18} /><span>Explorer</span>
          </button>
          <button type="button" className="workspace-action workspace-compact-control" onClick={onSearch} aria-haspopup="dialog">
            <Search aria-hidden="true" size={18} /><span>Search</span>
          </button>
          <button type="button" id="status-command-terminal" className="workspace-action workspace-status-terminal"
            onClick={workspace.terminal.open ? workspace.closeTerminal : workspace.openTerminal} aria-expanded={workspace.terminal.open} aria-label="Command Terminal">
            <Terminal aria-hidden="true" size={18} /><span>Terminal</span>
          </button>
          <button type="button" className="workspace-action"
            onClick={() => isAuthenticated ? workspace.navigate("/admin/") : openAuthTerminal()}
            aria-haspopup={isAuthenticated ? undefined : "dialog"}>
            <AdminIcon aria-hidden="true" size={18} /><span>{adminLabel}</span>
          </button>
        </nav>
      </footer>
    </>
  )
}

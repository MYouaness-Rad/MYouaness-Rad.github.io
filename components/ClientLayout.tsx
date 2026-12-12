"use client"

import dynamic from "next/dynamic"
import { useEffect, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import { Search, Terminal } from "lucide-react"
import { useActiveSection } from "@/hooks/useActiveSection"
import { useCompactWorkspace } from "@/hooks/useCompactWorkspace"
import { WorkspaceProvider, useWorkspace } from "@/context/WorkspaceContext"
import { StatusBarProvider } from "@/context/StatusBarContext"
import { ExplorerProvider, useExplorer } from "@/context/ExplorerContext"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { TerminalFocusProvider } from "@/context/TerminalFocusContext"
import Sidebar from "./Sidebar"
import Header from "./Header"
import EditorBreadcrumbs from "./EditorBreadcrumbs"
import StatusBar from "./StatusBar"
import SidePanel from "./SidePanel"
import AuthTerminal from "./AuthTerminal"

const CommandTerminal = dynamic(() => import("./command-terminal"), { ssr: false })
const CommandPalette = dynamic(() => import("./command-palette"), { ssr: false })

function LayoutInner({ children }: { children: ReactNode }) {
  const workspace = useWorkspace()
  const { closeExplorer } = useExplorer()
  const { showAuthTerminal, closeAuthTerminal, login } = useAuth()
  const pathname = usePathname()
  const activeSection = useActiveSection(pathname || "/")
  const compact = useCompactWorkspace()
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    function handleQuickOpen(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing ||
        !(event.ctrlKey || event.metaKey) || !event.shiftKey || event.key.toUpperCase() !== "P" ||
        document.querySelector("dialog:modal")) return
      event.preventDefault()
      setSearchOpen(true)
    }
    window.addEventListener("keydown", handleQuickOpen)
    return () => window.removeEventListener("keydown", handleQuickOpen)
  }, [])

  function navigateFromSearch(section: string) {
    if (section.startsWith("projects-")) workspace.openProject(section.slice("projects-".length))
    else workspace.navigate(`/#${section === "skills" ? "technologies" : section}`)
    if (compact) closeExplorer()
  }

  return (
    <div className="workspace-shell">
      <header className="workspace-titlebar">
        <button type="button" className="workspace-action workspace-title" onClick={() => workspace.navigate("/#hero")}>
          <Terminal aria-hidden="true" size={18} /> Mina Youaness
        </button>
        <button type="button" className="workspace-quick-open" onClick={() => setSearchOpen(true)} aria-haspopup="dialog">
          <Search aria-hidden="true" size={15} /><span>Quick Open</span><kbd>Ctrl/⌘ ⇧ P</kbd>
        </button>
      </header>
      <div className="workspace-body">
        <Sidebar onSearch={() => setSearchOpen(true)} />
        <SidePanel activeSection={activeSection} compact={compact} onSearch={() => setSearchOpen(true)} />
        <div className="workspace-editor">
          <Header />
          <EditorBreadcrumbs activeSection={activeSection} />
          <main id="portfolio-editor" data-editor-route={pathname?.startsWith("/projects/") ? "project" : undefined}
            hidden={!compact && workspace.terminal.maximized} className="workspace-content main-scrollbar">
            {children}
          </main>
          {workspace.terminal.mounted && <CommandTerminal />}
        </div>
      </div>
      <StatusBar onSearch={() => setSearchOpen(true)} />
      {searchOpen && <CommandPalette onNavigate={navigateFromSearch} onClose={() => setSearchOpen(false)} />}
      {showAuthTerminal && <AuthTerminal onLogin={login} onClose={closeAuthTerminal} />}
    </div>
  )
}

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <StatusBarProvider>
        <ExplorerProvider>
          <WorkspaceProvider>
            <TerminalFocusProvider>
              <LayoutInner>{children}</LayoutInner>
            </TerminalFocusProvider>
          </WorkspaceProvider>
        </ExplorerProvider>
      </StatusBarProvider>
    </AuthProvider>
  )
}

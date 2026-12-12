"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useExplorer } from "./ExplorerContext"
import { accents, sections, themes, type ToolCall, type ToolResult } from "@/lib/commands/contract"
import { hasTechnology, projectSlugs, publicCatalog, searchCatalog } from "@/lib/commands/catalog"
import { downloadResume } from "@/lib/commands/download-resume"
import { externalLinks } from "@/lib/commands/contract"

type Accent = (typeof accents)[number]
type Theme = (typeof themes)[number]
type Section = (typeof sections)[number]
type Settings = { accent: Accent; shortcut: string; height: number }
const defaults: Settings = { accent: "default", shortcut: "Backquote", height: 320 }
const shortcuts = ["Backquote", "Digit9", ""] as const
const readSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("portfolio.workspace") ?? "{}")
    return {
      accent: accents.includes(saved.accent) ? saved.accent as Accent : defaults.accent,
      shortcut: shortcuts.includes(saved.shortcut) ? saved.shortcut as string : defaults.shortcut,
      height: Number.isFinite(saved.height) ? Math.max(180, Math.min(700, saved.height)) : defaults.height,
    }
  } catch {
    return defaults
  }
}

function useWorkspaceState() {
  const router = useRouter()
  const pathname = usePathname()
  const explorer = useExplorer()
  const { theme, setTheme } = useTheme()
  const currentTheme = themes.find(value => value === theme) ?? "dark"
  const [settings, setSettings] = useState(defaults)
  const [hydrated, setHydrated] = useState(false)
  const [terminal, setTerminal] = useState({ open: false, mounted: false, maximized: false })
  const [filters, setFilters] = useState<{ projects: string | null; experience: string | null }>({ projects: null, experience: null })
  const [projectTabs, setProjectTabs] = useState<string[]>([])
  const [highlight, setHighlight] = useState<string | null>(null)
  const views = useRef<string[]>([])
  const opener = useRef<HTMLElement | null>(null)
  const state = { filters, accent: settings.accent, theme: currentTheme, sidebarOpen: explorer.isOpen }
  const live = useRef(state)
  const undo = useRef<{ before: typeof state; after: typeof state } | null>(null)
  const revision = useRef(0)
  const project = pathname?.match(/^\/projects\/([^/]+)/)?.[1] ?? null

  useEffect(() => {
    setSettings(readSettings())
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    document.documentElement.dataset.workspaceAccent = settings.accent
    try { localStorage.setItem("portfolio.workspace", JSON.stringify(settings)) } catch { /* Storage is optional. */ }
  }, [hydrated, settings])

  useEffect(() => {
    if (project && projectSlugs.includes(project)) {
      setProjectTabs(tabs => tabs.includes(project) ? tabs : [...tabs, project])
    }
  }, [project])

  useEffect(() => {
    live.current = state
  })

  function openTerminal() {
    if (terminal.open) {
      document.querySelector<HTMLInputElement>("#command-terminal-panel input")?.focus()
      return
    }
    if (document.activeElement instanceof HTMLElement) opener.current = document.activeElement
    setTerminal(previous => ({ ...previous, open: true, mounted: true }))
  }

  function closeTerminal() {
    setTerminal(previous => ({ ...previous, open: false, maximized: false }))
    requestAnimationFrame(() => {
      if (opener.current?.isConnected) opener.current.focus()
      else document.getElementById("status-command-terminal")?.focus()
    })
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!settings.shortcut || event.code !== settings.shortcut || event.defaultPrevented || event.repeat ||
        event.isComposing || event.altKey || event.shiftKey || (!event.metaKey && !event.ctrlKey)) return
      const target = event.target
      if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable], [role=dialog]") &&
        !target.closest("#command-terminal-panel")) return
      event.preventDefault()
      if (terminal.open) closeTerminal()
      else openTerminal()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [settings.shortcut, terminal.open])

  function navigate(path: string, remember = true) {
    const current = `${window.location.pathname}${window.location.hash}`
    if (remember && current !== path && (window.location.pathname === "/" || projectSlugs.includes(project ?? ""))) {
      views.current = [...views.current.slice(-19), current]
    }
    revision.current++
    if (pathname === "/" && path.startsWith("/#")) {
      if (current !== path) window.history.pushState(null, "", path)
      document.getElementById(path.slice(2))?.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      })
      return
    }
    router.push(path)
  }

  function openProject(slug: string) {
    if (!projectSlugs.includes(slug)) return false
    setProjectTabs(tabs => tabs.includes(slug) ? tabs : [...tabs, slug])
    navigate(`/projects/${slug}/`)
    return true
  }

  function closeProject(slug: string) {
    if (!projectTabs.includes(slug)) return false
    const index = projectTabs.indexOf(slug)
    const remaining = projectTabs.filter(tab => tab !== slug)
    setProjectTabs(remaining)
    if (project === slug) {
      const neighbor = remaining[Math.max(0, index - 1)]
      navigate(neighbor ? `/projects/${neighbor}/` : "/", false)
    }
    return true
  }

  function updateState(next: typeof state) {
    if (next.filters !== live.current.filters) setFilters(next.filters)
    if (next.theme !== live.current.theme) setTheme(next.theme)
    if (next.accent !== live.current.accent) setSettings(previous => ({ ...previous, accent: next.accent }))
    if (next.sidebarOpen !== live.current.sidebarOpen) {
      if (next.sidebarOpen) explorer.openExplorer()
      else explorer.closeExplorer()
    }
    live.current = next
    revision.current++
  }

  function filter(collection: keyof typeof filters, technology: string | null) {
    updateState({ ...live.current, filters: { ...live.current.filters, [collection]: technology } })
  }

  function getContext(resultIds: string[]) {
    const scrollStart = document.querySelector("main")?.getBoundingClientRect().top ?? 0
    const visibleSection = [...sections].reverse().find(section => {
      const element = document.getElementById(section)
      return element && element.getBoundingClientRect().top <= scrollStart + 80
    })
    const activeSection = visibleSection ?? sections.find(section => `#${section}` === window.location.hash)
    return {
      route: project ? "project" as const : pathname === "/" ? "home" as const : "other" as const,
      section: pathname === "/" ? activeSection ?? "hero" as Section : null,
      project, projectFilter: filters.projects, experienceFilter: filters.experience,
      theme: currentTheme, accent: settings.accent, sidebarOpen: explorer.isOpen, resultIds,
    }
  }

  async function execute(call: ToolCall, signal?: AbortSignal): Promise<ToolResult> {
    signal?.throwIfAborted()
    switch (call.name) {
      case "navigateToSection":
        navigate(`/#${call.args.section}`)
        return { message: `Opened ${call.args.section}.` }
      case "openProject":
        if (!openProject(call.args.slug)) throw new Error("That project is unavailable.")
        return { message: `Opened ${call.args.slug}.` }
      case "closeProject":
        if (!closeProject(call.args.slug)) throw new Error("That project tab is already closed.")
        return { message: `Closed ${call.args.slug}.` }
      case "filterProjects":
      case "filterExperience": {
        const collection = call.name === "filterProjects" ? "projects" : "experience"
        const items = publicCatalog.filter(item => item.kind === collection && hasTechnology(item.tags, call.args.technology))
        filter(collection, call.args.technology)
        navigate(`/#${collection}`)
        return { message: `${items.length} matching ${collection === "experience" ? "roles" : "projects"}.`, items }
      }
      case "clearFilters":
        updateState({ ...live.current, filters: { projects: null, experience: null } })
        setHighlight(null)
        return { message: "Filters cleared." }
      case "searchPortfolio": {
        const items = searchCatalog(publicCatalog, call.args.query)
        setHighlight(items[0]?.id ?? null)
        return { message: `${items.length} search results.`, items }
      }
      case "getPortfolio":
        return { message: `Portfolio ${call.args.collection}`, items: publicCatalog.filter(item => item.kind === call.args.collection) }
      case "compareExperience":
        return { message: "Technology comparison", comparison: [call.args.first, call.args.second].map(technology => ({
          technology,
          projects: publicCatalog.filter(item => item.kind === "projects" && hasTechnology(item.tags, technology)).length,
          roles: publicCatalog.filter(item => item.kind === "experience" && hasTechnology(item.tags, technology)).length,
        })) }
      case "setTheme":
        updateState({ ...live.current, theme: call.args.theme })
        return { message: `Theme set to ${call.args.theme}.` }
      case "setAccentColor":
        updateState({ ...live.current, accent: call.args.accent })
        return { message: `Accent set to ${call.args.accent}.` }
      case "setSidebar":
        updateState({ ...live.current, sidebarOpen: call.args.open })
        return { message: call.args.open ? "Explorer opened." : "Explorer closed." }
      case "downloadResume":
        await downloadResume(signal)
        return { message: "Résumé downloaded." }
      case "openExternal":
        window.open(externalLinks[call.args.link], "_blank", "noopener,noreferrer")
        return { message: `Opened ${call.args.link}.` }
      case "showContact":
        navigate("/#contact")
        return { message: "Opened contact options." }
      case "resetWorkspace":
        updateState({ filters: { projects: null, experience: null }, theme: "dark", accent: "default", sidebarOpen: false })
        setSettings(defaults)
        setTerminal(previous => ({ ...previous, maximized: false }))
        setHighlight(null)
        setProjectTabs([])
        navigate("/", false)
        undo.current = null
        return { message: "Workspace reset." }
      case "goBack": {
        const previous = views.current.pop()
        if (!previous) return { message: "There is no previous workspace view." }
        navigate(previous, false)
        return { message: "Returned to the previous workspace view." }
      }
      case "undo": {
        const entry = undo.current
        if (!entry) return { message: "There is no reversible workspace change." }
        undo.current = null
        const current = live.current
        const next = { ...current }
        if (current.theme === entry.after.theme) next.theme = entry.before.theme
        if (current.accent === entry.after.accent) next.accent = entry.before.accent
        if (current.sidebarOpen === entry.after.sidebarOpen) next.sidebarOpen = entry.before.sidebarOpen
        const nextFilters = { ...current.filters }
        for (const key of ["projects", "experience"] as const) {
          if (current.filters[key] === entry.after.filters[key]) nextFilters[key] = entry.before.filters[key]
        }
        updateState({ ...next, filters: nextFilters })
        return { message: "Restored workspace settings that still matched the last change." }
      }
    }
  }

  function remember(before: typeof state) {
    const after = live.current
    if (JSON.stringify(before) !== JSON.stringify(after)) undo.current = { before, after }
  }

  return {
    terminal, openTerminal, closeTerminal, settings, filters, filter, highlight, setHighlight,
    navigate, openProject, closeProject, projectTabs, getContext, execute, remember,
    snapshot: () => live.current, revision: () => revision.current,
    setMaximized: () => setTerminal(previous => ({ ...previous, maximized: !previous.maximized })),
    setHeight: (height: number) => setSettings(previous => ({ ...previous, height: Math.max(180, Math.min(700, height)) })),
    setShortcut: (shortcut: string) => setSettings(previous => ({ ...previous, shortcut })),
  }
}

const WorkspaceContext = createContext<ReturnType<typeof useWorkspaceState> | null>(null)

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const workspace = useWorkspaceState()
  return <WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider>
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext)
  if (!workspace) throw new Error("WorkspaceProvider is required")
  return workspace
}

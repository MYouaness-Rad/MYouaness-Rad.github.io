"use client"

import { usePathname } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { Award, Briefcase, ChevronDown, ChevronRight, Code, FileText, FolderOpen, GraduationCap, Mail, Search, User, X } from "lucide-react"
import { useWorkspace } from "@/context/WorkspaceContext"
import { useExplorer } from "@/context/ExplorerContext"
import { useResumeData } from "@/hooks/useResumeData"
import { slugify } from "@/lib/utils"
import TreeItem from "./TreeItem"
import CareerGitHistory from "./CareerGitHistory"
import SkillsMarketplace from "./SkillsMarketplace"
import RecruiterDashboard from "./RecruiterDashboard"
import WorkspaceSettings from "./WorkspaceSettings"
import WorkspaceDialog from "./WorkspaceDialog"
import { workspacePanels } from "./Sidebar"

export default function SidePanel({ activeSection, compact, onSearch }: {
  activeSection: string
  compact: boolean
  onSearch: () => void
}) {
  const pathname = usePathname()
  const slug = pathname?.match(/^\/projects\/([^/]+)/)?.[1]
  const activeFile = slug ? `projects-${slug}` : pathname === "/" ? activeSection : null
  const workspace = useWorkspace()
  const { isOpen, closeExplorer, activeTab, openExplorer } = useExplorer()
  const { resumeData: apiResumeData } = useResumeData()
  const [treeOpen, setTreeOpen] = useState(true)
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!isOpen || compact) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog:modal")) closeExplorer()
    }
    window.addEventListener("keydown", closeOnEscape)
    return () => window.removeEventListener("keydown", closeOnEscape)
  }, [isOpen, compact, closeExplorer])

  function toggleDir(id: string) {
    setExpandedDirs((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const fileStructure = useMemo(() => {
    const structure: any[] = [
      { id: "hero", name: "hero.ts", icon: User, color: "var(--workspace-accent-text)", type: "file" },
      { id: "technologies", name: "technologies.ts", icon: Code, color: "var(--vscode-blue-light)", type: "file" },
      { id: "contact", name: "contact.ts", icon: Mail, color: "var(--sidebar-text-muted)", type: "file" },
    ]
    const projectsList = apiResumeData?.projects && apiResumeData.projects.length > 0
      ? apiResumeData.projects.map((p: any) => (p as any).slug || slugify(p.name))
      : []
    const projectsChildren = projectsList.length > 0
      ? projectsList.map((slug) => ({ id: `projects-${slug}`, name: `${slug}.md`, icon: FileText, color: "var(--workspace-accent-text)", parent: "projects" }))
      : [{ id: "projects-empty", name: "No projects available.ts", icon: FileText, color: "var(--sidebar-text-muted)", parent: "projects", empty: true }]

    structure.push({ id: "projects", name: "projects/", icon: FolderOpen, color: "var(--sidebar-directory-color)", type: "directory", children: projectsChildren })

    const experienceChildren = (apiResumeData?.experience || []).map((exp: any) => ({ id: `experience-${exp.id}`, name: `${slugify(exp.company.toLowerCase())}.ts`, icon: Briefcase, color: "var(--sidebar-text-muted)", parent: "experience" }))
    structure.push({ id: "experience", name: "experience/", icon: FolderOpen, color: "var(--sidebar-directory-color)", type: "directory", children: experienceChildren })

    const educationChildren = (apiResumeData?.education || []).map((edu: any, idx: any) => ({ id: `education-${idx}`, name: `${slugify((edu.degree || "unknown-degree").toLowerCase())}.ts`, icon: GraduationCap, color: "var(--sidebar-text-muted)", parent: "education" }))
    structure.push({ id: "education", name: "education/", icon: FolderOpen, color: "var(--sidebar-directory-color)", type: "directory", children: educationChildren })

    const certificationsChildren = (apiResumeData?.certifications || []).map((cert: any, idx: any) => ({ id: `certifications-${idx}`, name: `${slugify((cert.name || "unknown-certificate").toLowerCase())}.ts`, icon: Award, color: "var(--sidebar-text-muted)", parent: "certifications" }))
    structure.push({ id: "certifications", name: "certifications/", icon: FolderOpen, color: "var(--sidebar-directory-color)", type: "directory", children: certificationsChildren })

    return structure
  }, [apiResumeData])

  if (!isOpen) return null

  function navigate(sectionId: string) {
    if (sectionId === "projects-empty") return
    if (sectionId.startsWith("projects-")) workspace.openProject(sectionId.slice("projects-".length))
    else workspace.navigate(`/#${sectionId === "skills" ? "technologies" : sectionId}`)
    if (compact) closeExplorer()
  }

  const name = workspacePanels.find((panel) => panel.id === activeTab)?.label ?? "Search"
  const content = (
    <div className="workspace-panel-content">
      {activeTab === "explorer" && (
        <>
          <button type="button" className="workspace-action workspace-tree-heading" onClick={() => setTreeOpen(!treeOpen)} aria-expanded={treeOpen}>
            {treeOpen ? <ChevronDown aria-hidden="true" size={15} /> : <ChevronRight aria-hidden="true" size={15} />}
            <FolderOpen aria-hidden="true" size={16} /> Portfolio files
          </button>
          {treeOpen && (
            <div className="workspace-file-tree">
              {fileStructure.map((file) => (
                <TreeItem key={file.id} id={file.id} name={file.name} icon={file.icon} color={file.color}
                  isActive={activeFile === file.id || (Boolean(activeFile?.startsWith(`${file.id}-`)) && !expandedDirs.has(file.id))}
                  isExpanded={expandedDirs.has(file.id)} onToggleExpand={file.type === "directory" ? toggleDir : undefined}
                  onClick={navigate}>
                  {file.children?.map((child: { id: string; name: string; icon: typeof FileText; color: string }) => (
                    <TreeItem key={child.id} {...child} isActive={activeFile === child.id} onClick={navigate} />
                  ))}
                </TreeItem>
              ))}
            </div>
          )}
        </>
      )}
      {activeTab === "search" && (
        <button type="button" className="workspace-action workspace-tree-heading" onClick={() => {
          if (compact) closeExplorer()
          onSearch()
        }}><Search aria-hidden="true" size={16} /> Quick Open</button>
      )}
      {activeTab === "git" && <CareerGitHistory onNavigate={navigate} />}
      {activeTab === "extensions" && <SkillsMarketplace onNavigate={navigate} />}
      {activeTab === "settings" && <><WorkspaceSettings /><RecruiterDashboard onNavigate={navigate} /></>}
    </div>
  )

  return compact ? (
    <WorkspaceDialog id="workspace-panel" title={name} onClose={closeExplorer} className="workspace-panel-dialog">
      {content}
      <nav className="workspace-panel-actions" aria-label="Explorer views">
        {workspacePanels.map(({ id, label, Icon }) => (
          <button key={id} type="button" className="workspace-action" onClick={() => openExplorer(id)} aria-pressed={activeTab === id}>
            <Icon size={18} aria-hidden="true" />{label}
          </button>
        ))}
      </nav>
    </WorkspaceDialog>
  ) : (
    <aside id="workspace-panel" className="workspace-dock" aria-label={name}>
      <div className="workspace-panel-header">
        <h2>{name}</h2>
        <button type="button" className="workspace-action workspace-icon-action" aria-label="Close sidebar" onClick={closeExplorer}><X aria-hidden="true" size={16} /></button>
      </div>
      {content}
    </aside>
  )
}

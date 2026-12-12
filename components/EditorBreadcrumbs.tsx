"use client"

import { ChevronRight, FileCode2, FileText, GitBranch } from "lucide-react"
import { usePathname } from "next/navigation"
import { useWorkspace } from "@/context/WorkspaceContext"
import { sections } from "@/lib/commands/contract"

const homeFiles = {
  hero: "hero.ts",
  projects: "projects.ts",
  experience: "experience.ts",
  technologies: "technologies.ts",
  education: "education.ts",
  certifications: "certifications.ts",
  contact: "contact.ts",
} as const

export default function EditorBreadcrumbs({ activeSection }: { activeSection: (typeof sections)[number] }) {
  const pathname = usePathname() || "/"
  const workspace = useWorkspace()
  const project = pathname.match(/^\/projects\/([^/]+)/)?.[1]
  const route = pathname.split("/")[1]
  const home = pathname === "/"
  const file = home ? homeFiles[activeSection] : project ? `${project}.md` : route === "github" ? "activity.log" : `${route}.md`
  const group = home ? "resume" : project || route === "case-study" ? "projects" : route === "github" ? "source-control" : "workspace"
  const FileIcon = home ? FileCode2 : route === "github" ? GitBranch : FileText

  return (
    <nav aria-label="Editor breadcrumb" className="editor-breadcrumb">
      <button type="button" onClick={() => workspace.navigate("/#hero")}>Portfolio</button>
      <ChevronRight aria-hidden="true" size={12} />
      {group === "projects"
        ? <button type="button" onClick={() => workspace.navigate("/#projects")}>{group}</button>
        : <span>{group}</span>}
      <ChevronRight aria-hidden="true" size={12} />
      <span className="editor-breadcrumb-file" aria-current="page">
        <FileIcon aria-hidden="true" size={13} />
        <span>{file}</span>
      </span>
    </nav>
  )
}

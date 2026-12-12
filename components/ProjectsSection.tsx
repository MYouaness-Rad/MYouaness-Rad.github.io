"use client"

import { useMemo } from "react"
import Link from "next/link"
import { ArrowRight, BookOpen, Building2, Calendar, FileCode2, GraduationCap, MessageCircle, Stethoscope, Users } from "lucide-react"
import { useWorkspace } from "@/context/WorkspaceContext"
import { hasTechnology } from "@/lib/commands/catalog"
import type { Project } from "@/types/resume"

const projectIcons = { Building2, Users, GraduationCap, Stethoscope, Calendar, MessageCircle, BookOpen }

function ProjectCard({ project, companyName, highlighted }: {
  project: Project
  companyName?: string
  highlighted: boolean
}) {
  const workspace = useWorkspace()
  const Icon = projectIcons[project.icon as keyof typeof projectIcons] ?? FileCode2
  const { slug } = project

  return (
    <article className="editor-panel project-file" data-featured={project.featured || undefined}
      data-workspace-highlight={highlighted || undefined}>
      <header className="project-file-bar">
        <Icon aria-hidden="true" size={15} className="project-file-icon" />
        <span className="min-w-0 truncate">{slug ? `${slug}.md` : project.name}</span>
        {project.status && <span className="project-file-status">{project.status}</span>}
      </header>

      <div className="project-file-body">
        <h3>{project.name}</h3>
        <p className="project-file-meta">
          <span>{companyName || "Independent project"}</span>
          {project.year && <time>{project.year}</time>}
        </p>
        <p className="project-file-description">{project.description}</p>
        {!!project.technologies?.length && (
          <ul className="project-tags" aria-label="Technologies">
            {project.technologies.map(technology => <li key={technology}>{technology}</li>)}
          </ul>
        )}
      </div>

      {slug && (
        <footer className="project-file-footer">
          <Link href={`/projects/${slug}/`} className="project-file-link"
            aria-label={`Open case study for ${project.name}`}
            onNavigate={event => {
              event.preventDefault()
              workspace.openProject(slug)
            }}>
            Open case study <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </footer>
      )}
    </article>
  )
}

type ProjectResume = {
  projects: Project[]
  experience?: { company: string; projects?: string[] }[]
}

export default function ProjectsSection({ resumeData }: { resumeData: ProjectResume }) {
  const workspace = useWorkspace()
  const selected = workspace.filters.projects
  const { projects, experience } = resumeData
  const tags = useMemo(() => [...new Set(projects.flatMap(project => project.technologies ?? []))].sort(), [projects])
  const visible = selected ? projects.filter(project => hasTechnology(project.technologies ?? [], selected)) : projects

  return (
    <div className="project-theme">
      <div className="editor-toolbar">
        <label className="flex flex-wrap items-center gap-2 text-sm">
          Project technology
          <select value={selected ?? ""} className="rounded border border-[var(--projects-border)] bg-[var(--projects-card-bg)] px-2 py-1"
            onChange={event => workspace.filter("projects", event.target.value || null)}>
            <option value="">All technologies</option>
            {selected && !tags.includes(selected) && <option>{selected}</option>}
            {tags.map(tag => <option key={tag}>{tag}</option>)}
          </select>
        </label>
        <Link href="/case-study/" className="editor-link">How this portfolio works</Link>
      </div>
      {!visible.length && <p className="editor-panel p-4 text-sm" role="status">No projects match this technology.</p>}
      <div className="workspace-card-grid">
        {visible.map(project => (
          <ProjectCard key={project.slug || project.name} project={project}
            companyName={experience?.find(role => project.slug && role.projects?.includes(project.slug))?.company}
            highlighted={workspace.highlight === project.slug} />
        ))}
      </div>
    </div>
  )
}

"use client"

import { Building2, ChevronRight, GitFork, Lock } from "lucide-react"
import type { Project } from "@/types/resume"

interface ProjectMetadataProps {
  project: Project
  company?: string
  hasDocument: boolean
}

export default function ProjectMetadata({ project, company, hasDocument }: ProjectMetadataProps) {
  const Title = hasDocument ? "p" : "h1"

  return (
    <section className="project-summary" aria-label="Project summary">
      <Title className="project-summary-title">{project.name}</Title>
      {(company || project.isPrivateRepo) && (
        <ul className="project-summary-meta" aria-label="Project details">
          {company && <li><Building2 aria-hidden="true" size={14} /> {company}</li>}
          {project.isPrivateRepo && <li><Lock aria-hidden="true" size={13} /> Private repository</li>}
        </ul>
      )}
      <p className="project-summary-description">{project.description}</p>
      {!!project.technologies?.length && (
        <ul className="project-tags" aria-label="Technologies">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
      )}
      {!!project.relatedRepos?.length && (
        <details className="project-repositories">
          <summary><ChevronRight aria-hidden="true" size={14} /> Related repositories ({project.relatedRepos.length})</summary>
          <ul>
            {project.relatedRepos.map((repo) => (
              <li key={repo.url}>
                <a className="editor-link" href={repo.url} target="_blank" rel="noopener noreferrer">
                  <GitFork aria-hidden="true" size={14} /> {repo.name}
                  {repo.isPrivate && <Lock size={12} role="img" aria-label="Private repository" />}
                </a>
                <p>{repo.description}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  )
}

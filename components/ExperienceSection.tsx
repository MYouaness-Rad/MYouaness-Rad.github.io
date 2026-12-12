"use client"

import { useWorkspace } from "@/context/WorkspaceContext"
import { hasTechnology } from "@/lib/commands/catalog"
import { Calendar, MapPin, Briefcase, CheckCircle, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

interface ResumeData {
  experience: Array<{
    id: number
    company: string
    title: string
    startDate: string
    endDate: string
    description: string
    technologies: string[]
    type?: string
    achievements?: string[]
    projects?: string[]
  }>
  projects?: Array<{
    name: string
    slug?: string
    description: string
  }>
}

interface ExperienceSectionProps {
  resumeData: ResumeData
}

export default function ExperienceSection({ resumeData }: ExperienceSectionProps) {
  const workspace = useWorkspace()
  const selected = workspace.filters.experience
  const tags = [...new Set(resumeData.experience.flatMap(role => role.technologies ?? []))].sort()
  const visible = selected ? resumeData.experience.filter(role => hasTechnology(role.technologies ?? [], selected)) : resumeData.experience
  return (
    <div className="min-w-0">
      <label className="editor-toolbar text-sm !justify-start">
        Experience technology
        <select value={selected ?? ""} className="rounded border border-[var(--vscode-border)] bg-[var(--vscode-tab)] px-2 py-1"
          onChange={event => workspace.filter("experience", event.target.value || null)}>
          <option value="">All technologies</option>
          {selected && !tags.includes(selected) && <option>{selected}</option>}
          {tags.map(tag => <option key={tag}>{tag}</option>)}
        </select>
      </label>
      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-2 sm:left-6 top-0 bottom-0 w-0.5 bg-[var(--vscode-border)]"></div>

        <div className="space-y-4 pl-5 sm:pl-10">
          {(!visible.length) ? (
            <div className="text-center py-8">
              <p className="text-[var(--text-secondary)]">No experience matches this filter.</p>
            </div>
          ) : (
            visible.map(exp => (
            <div key={exp.id} id={`experience-${exp.id}`} data-workspace-highlight={workspace.highlight === `experience-${exp.id}` || undefined} className="relative scroll-mt-24">
              {/* Timeline marker */}
              <div className="absolute -left-[17px] sm:-left-[20px] top-3 w-3 sm:w-4 h-3 sm:h-4 bg-[var(--workspace-accent)] rounded-full border-2 sm:border-4 border-[var(--vscode-bg)] z-10"></div>

              {/* Step card */}
              <div
                className="editor-panel relative p-4 sm:p-6"
              >

                {/* Card content */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    {/* Title + Badge */}
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                      <Briefcase className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 text-[var(--vscode-green)]" />
                      <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] break-words">{exp.title}</h3>
                      {exp.type && (
                        <Badge
                          variant="outline"
                          className="text-[var(--vscode-green)] border-[var(--vscode-green)]"
                        >
                          {exp.type}
                        </Badge>
                      )}
                    </div>

                    {/* Company + Dates */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-[var(--text-primary)] mb-2">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <MapPin className="w-4 h-4 text-[var(--vscode-blue)] flex-shrink-0" />
                        <span className="font-semibold text-[var(--vscode-blue)] truncate">{exp.company}</span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2">
                        <Calendar className="w-4 h-4 text-[var(--vscode-yellow)] flex-shrink-0" />
                        <span className="text-[var(--vscode-yellow)] text-xs sm:text-sm truncate">{exp.startDate} - {exp.endDate}</span>
                      </div>
                    </div>

                    <p className="text-[var(--text-primary)] text-sm leading-relaxed mb-3 sm:mb-4 break-words">{exp.description}</p>
                  </div>
                </div>

                {/* Achievements */}
                <div className="mb-3 sm:mb-4">
                  <h4 className="text-[var(--vscode-blue)] font-mono mb-1 sm:mb-2 text-xs sm:text-sm">// Journey Milestones</h4>
                  <div className="bg-[var(--bg-primary)] rounded-lg p-2 sm:p-3 mb-2 sm:mb-3 transition-all duration-500 border border-[var(--border-color)] overflow-x-auto">
                    <ul className="space-y-1 sm:space-y-2">
                      {(exp.achievements || []).map((achievement, achIndex) => (
                        <li key={achIndex} className="flex items-start gap-1 sm:gap-2 text-[var(--text-primary)] text-xs sm:text-sm">
                          <CheckCircle className="w-4 h-4 text-[var(--vscode-green)] mt-0.5 flex-shrink-0" />
                          <span className="break-words">{achievement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Technologies */}
                <div>
                  <h4 className="text-[var(--vscode-blue)] font-mono mb-1 sm:mb-2 text-xs sm:text-sm">// Tech Stack Evolved</h4>
                  <div className="flex flex-wrap gap-1 overflow-x-auto">
                    {(exp.technologies || []).map((tech, techIndex) => (
                      <Badge
                        key={techIndex}
                        variant="secondary"
                        className="bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs sm:text-sm border border-[var(--border-color)] hover:border-[var(--vscode-blue)] hover:text-[var(--vscode-blue)] transition-colors flex-shrink-0"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Related Projects */}
                {exp.projects && exp.projects.length > 0 && (
                  <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-[var(--border-color)]">
                    <h4 className="text-[var(--vscode-green)] font-mono mb-3 text-xs sm:text-sm flex items-center gap-2">
                      //<Briefcase className="w-3 h-3 sm:w-4 sm:h-4" />
                      Projects
                      
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {exp.projects.map((projectSlug) => {
                        const project = resumeData.projects?.find(p => p.slug === projectSlug)
                        if (!project) return null
                        
                        return (
                          <Link
                            key={projectSlug}
                            href={`/projects/${projectSlug}`}
                            className="group inline-flex items-center gap-1.5 px-3 py-2 rounded-lg editor-panel hover:border-[var(--workspace-accent)]"
                          >
                            <span className="text-xs sm:text-sm text-[var(--vscode-green)] font-semibold">
                              {project.name}
                            </span>
                            <ExternalLink className="w-3 h-3 text-[var(--vscode-green)] opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>

            </div>
          ))
          )}
        </div>

        {/* End marker */}
        <div className="absolute left-2 sm:left-6 bottom-0 w-3 sm:w-4 h-3 sm:h-4 bg-[var(--vscode-yellow)] rounded-full border-2 sm:border-4 border-[var(--bg-primary)] z-10 shadow-md shadow-[var(--vscode-yellow)]/50"></div>
      </div>
    </div>
  )
}

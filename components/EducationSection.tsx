import { useWorkspace } from "@/context/WorkspaceContext"
import { GraduationCap, Calendar, Building } from "lucide-react"

interface ResumeData {
  education: Array<{
    degree: string
    institution: string
    year: string
    gpa?: string
  }>
}

interface EducationSectionProps {
  resumeData: ResumeData
}

export default function EducationSection({ resumeData }: EducationSectionProps) {
  const workspace = useWorkspace()
  return (
    <div className="min-w-0">
      {/* Education cards */}
      <div className="grid gap-6 sm:gap-8">
        {resumeData.education.map((edu, index) => (
          <div
            key={index}
            id={`education-${index}`}
            data-workspace-highlight={workspace.highlight === `education-${index}` || undefined}
            className="editor-panel p-4 sm:p-6 scroll-mt-16"
            style={{
              backgroundColor: "var(--vscode-sidebar)",
              borderColor: "var(--vscode-border)",
              transitionDelay: `${index * 200}ms`,
              transitionDuration: "600ms",
            }}
          >
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
              {/* Icon */}
              <div className="flex-shrink-0">
                <div
                  className="editor-file-icon flex size-11 items-center justify-center"
                >
                  <GraduationCap className="size-5" />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1">
                <h3
                  className="text-xl sm:text-2xl font-bold mb-2 group-hover:text-[var(--vscode-green)] transition-colors duration-300"
                  style={{ color: "var(--vscode-text)" }}
                >
                  {edu.degree}
                </h3>

                <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-2 sm:gap-4 mb-4">
                  <div className="flex items-center gap-2 text-[var(--vscode-text-muted)] text-sm sm:text-base">
                    <Building className="w-4 h-4 text-[var(--vscode-blue)]" />
                    <span>{edu.institution}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[var(--vscode-text-muted)] text-sm sm:text-base">
                    <Calendar className="w-4 h-4 text-[var(--vscode-green)]" />
                    <span>{edu.year}</span>
                  </div>
                </div>

                <div className="leading-relaxed text-sm sm:text-base text-[var(--vscode-text-muted)]">
                  <p>
                    Strong technical fundamentals in computer science, software engineering, and web
                    development technologies.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

"use client"
import { Code, Database, Globe, Wrench, Shield, Zap } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface ResumeData {
  skills: {
    languages: string[]
    frameworks: string[]
    databases: string[]
    technologies: string[]
    versionControl: string[]
    methodologies: string[]
    standards: string[]
  }
}

interface TechnologiesSectionProps {
  resumeData: ResumeData
}

// This will be defined inside the component


export default function TechnologiesSection({ resumeData }: TechnologiesSectionProps) {
  const techCategories = [
    {
      name: "Languages",
      icon: Code,
      color: "from-blue-400 to-cyan-500",
      items: resumeData.skills.languages,
    },
    {
      name: "Frameworks",
      icon: Globe,
      color: "from-green-400 to-emerald-500",
      items: resumeData.skills.frameworks,
    },
    {
      name: "Databases",
      icon: Database,
      color: "from-purple-400 to-violet-500",
      items: resumeData.skills.databases,
    },
    {
      name: "Tools & Technologies",
      icon: Wrench,
      color: "from-orange-400 to-red-500",
      items: [...resumeData.skills.technologies, ...resumeData.skills.versionControl],
    },
    {
      name: "Methodologies",
      icon: Zap,
      color: "from-yellow-400 to-orange-500",
      items: resumeData.skills.methodologies,
    },
    {
      name: "Standards & Best Practices",
      icon: Shield,
      color: "from-indigo-400 to-blue-500",
      items: resumeData.skills.standards,
    },
  ]

  return (
    <div className="max-w-6xl mx-auto">
  <div className="workspace-card-grid">
    {techCategories.map(category => {
      const Icon = category.icon
      return (
        <div
          key={category.name}
          className="editor-panel p-4"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="editor-file-icon p-2">
              <Icon className="size-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[var(--tech-text-white)]">{category.name}</h3>
              <p className="text-sm text-[var(--tech-text-muted)]">{category.items.length} technologies</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="bg-[var(--tech-card-bg)] rounded p-3 mb-4">
              <code className="text-xs text-[var(--tech-text-accent-blue)] font-mono break-words">
                {category.name.toLowerCase()
                .replace(/&/g, "and")
                .replace(/\s+(.)/g, (_, c) => c.toUpperCase())
                .replace(/\s+/g, "")
                .replace(/^(.)/, (_, c) => c.toLowerCase())}: [
              </code>
            </div>

            <div className="flex flex-wrap gap-2">
              {category.items.map((item, itemIndex) => (
                <Badge
                  key={itemIndex}
                  variant="secondary"
                  className="
                    bg-[var(--tech-card-bg)] 
                    text-[var(--tech-text-muted)] 
                    border border-[var(--tech-border)] 
                    hover:border-[var(--tech-primary)] 
                    hover:text-[var(--tech-primary)] 
                    transition-colors text-xs
                  "
                >
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )
    })}
  </div>
</div>

  )
}

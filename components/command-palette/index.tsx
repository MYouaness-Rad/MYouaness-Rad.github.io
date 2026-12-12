"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import WorkspaceDialog from "../WorkspaceDialog"
import { useWorkspace } from "@/context/WorkspaceContext"
import { Search, Code, Hash, Briefcase, Award } from "lucide-react"
import { staticResumeData } from "@/lib/resume-data"
import { useResumeData } from "@/hooks/useResumeData"
import { COMMANDS, NAVIGATION_COMMANDS } from "./data"
import { fuzzyMatch, fuzzySearch } from "./fuzzy"
import { ResultList } from "./ResultList"
import { groupResultsByCategory } from "./grouping"
import type { CommandPaletteProps, SearchResult, IndexedData } from "./types"

// Command palette content - isolated from portal wrapper
export default function CommandPalette({ onNavigate, onClose }: CommandPaletteProps) {
  const workspace = useWorkspace()
  const { resumeData: apiResumeData } = useResumeData()
  const data: any = apiResumeData || staticResumeData

  // Pre-index data ONCE - only recalculates when data changes
  const indexedData = useMemo<IndexedData>(() => {
    const skillsByCategory = data?.skills || staticResumeData?.skills || {}
    return {
      skillsCategories: Object.entries(skillsByCategory) as Array<[string, string[]]>,
      technologies: Array.isArray(data?.technologies) ? data.technologies : [],
      experience: Array.isArray(data?.experience) ? data.experience : [],
      certifications: Array.isArray(data?.certifications) ? data.certifications : [],
      projects: Array.isArray(data?.projects) ? data.projects : [],
    }
  }, [data])

  const [query, setQuery] = useState("")
  const [debouncedQuery, setDebouncedQuery] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const resultsRef = useRef<HTMLDivElement>(null)

  // Debounce query input (120ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
    }, 120)
    return () => clearTimeout(timer)
  }, [query])

  // Reset selected index when debounced query changes
  useEffect(() => {
    setSelectedIndex(0)
  }, [debouncedQuery])

  // Optimized search function - works with pre-indexed data + fuzzy matching
  const results = useMemo(() => {
    const q = debouncedQuery.trim()
    const ql = q.toLowerCase()
    const results: SearchResult[] = []

    // Command mode: starts with '>'
    const isCommandMode = q.startsWith('>')
    const cq = isCommandMode ? q.slice(1).trim() : ''

    if (isCommandMode) {
      COMMANDS.forEach((cmd) => {
        if (!cq) {
          results.push({ ...cmd, score: 1.0 })
        } else {
          const score = fuzzySearch(cq, cmd.title, cmd.description)
          if (score > 0) {
            results.push({ ...cmd, score })
          }
        }
      })
      // Sort by score (highest first) and limit
      return results.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 10)
    }

    // Navigation commands (always available, filtered by query with fuzzy matching)
    NAVIGATION_COMMANDS.forEach((cmd) => {
      if (ql === "") {
        results.push({ ...cmd, score: 1.0 })
      } else {
        const score = fuzzySearch(ql, cmd.title, cmd.description)
        if (score > 0) {
          results.push({ ...cmd, score })
        }
      }
    })

    // Skills search - using pre-indexed data with fuzzy matching
    indexedData.skillsCategories.forEach(([category, skills]) => {
      const cat = String(category)
      const categoryTitle = `${cat.charAt(0).toUpperCase() + cat.slice(1)} Skills`
      const categoryDescription = `${skills?.length || 0} skills in ${cat}`
      
      if (ql === "") {
        results.push({
          id: `skills-${cat}`,
          title: categoryTitle,
          description: categoryDescription,
          category: "Skills",
          icon: Code,
          color: "#4ec9b0",
          type: "content",
          score: 1.0,
        })
      } else {
        const score = fuzzySearch(ql, cat, categoryTitle)
        if (score > 0.1) {
          results.push({
            id: `skills-${cat}`,
            title: categoryTitle,
            description: categoryDescription,
            category: "Skills",
            icon: Code,
            color: "#4ec9b0",
            type: "content",
            score,
          })
        }
      }
      
      // Individual skills with fuzzy matching
      if (ql && Array.isArray(skills)) {
        skills.forEach((skill: string) => {
          if (typeof skill === 'string') {
            const score = fuzzySearch(ql, skill)
            if (score > 0.1) {
              results.push({
                id: `skill-${cat}-${skill}`,
                title: skill,
                description: `${cat} skill`,
                category: "Skills",
                icon: Hash,
                color: "#4ec9b0",
                type: "content",
                score,
              })
            }
          }
        })
      }
    })

    // Root technologies - using pre-indexed data with fuzzy matching
    indexedData.technologies.forEach((tech: string) => {
      if (ql) {
        const score = fuzzySearch(ql, tech)
        if (score > 0.1) {
          results.push({
            id: `tech-${tech}`,
            title: tech,
            description: "Technology",
            category: "Technologies",
            icon: Code,
            color: "#9cdcfe",
            type: "content",
            score,
          })
        }
      }
    })

    // Experience search - using pre-indexed data with fuzzy matching
    indexedData.experience.forEach((exp: any) => {
      if (ql === "") {
        const duration = `${exp?.startDate || "Unknown"} - ${exp?.endDate || "Present"}`
        results.push({
          id: `experience-${exp?.id ?? "unknown"}`,
          title: exp?.company || "Experience",
          description: `${exp?.title || "Role"} • ${duration}`,
          category: "Experience",
          icon: Briefcase,
          color: "#dcdcaa",
          type: "content",
          score: 1.0,
        })
      } else {
        const techStrings = Array.isArray(exp?.technologies) ? exp.technologies.join(' ') : ''
        const score = fuzzySearch(
          ql,
          exp?.company,
          exp?.title,
          exp?.description,
          techStrings
        )
        if (score > 0.1) {
          const duration = `${exp?.startDate || "Unknown"} - ${exp?.endDate || "Present"}`
          results.push({
            id: `experience-${exp?.id ?? "unknown"}`,
            title: exp?.company || "Experience",
            description: `${exp?.title || "Role"} • ${duration}`,
            category: "Experience",
            icon: Briefcase,
            color: "#dcdcaa",
            type: "content",
            score,
          })
        }
      }
    })

    // Certifications search - using pre-indexed data with fuzzy matching
    indexedData.certifications.forEach((cert: any, index: number) => {
      if (ql === "") {
        results.push({
          id: `certifications-${index}`,
          title: cert?.name || "Certificate",
          description: cert?.issuer ? `Issued by ${cert.issuer}` : "Certification",
          category: "Certifications",
          icon: Award,
          color: "#ce9178",
          type: "content",
          score: 1.0,
        })
      } else {
        const score = fuzzySearch(ql, cert?.name, cert?.issuer)
        if (score > 0.1) {
          results.push({
            id: `certifications-${index}`,
            title: cert?.name || "Certificate",
            description: cert?.issuer ? `Issued by ${cert.issuer}` : "Certification",
            category: "Certifications",
            icon: Award,
            color: "#ce9178",
            type: "content",
            score,
          })
        }
      }
    })

    // Projects search - using pre-indexed data with fuzzy matching
    indexedData.projects.forEach((proj: any) => {
      if (ql) {
        const techStrings = Array.isArray(proj?.technologies) ? proj.technologies.join(' ') : ''
        const score = fuzzySearch(ql, proj?.name, proj?.description, techStrings)
        if (score > 0.1) {
          const slug = proj?.slug || (proj?.name ? proj.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") : "")
          results.push({
            id: `project-${slug}`,
            title: proj?.name || slug,
            description: proj?.description || "Project",
            category: "Projects",
            icon: Code,
            color: "#4ec9b0",
            type: "project",
            link: slug ? `/projects/${slug}/` : undefined,
            score,
          })
        }
      }
    })

    // Sort by score (highest first) and limit
    return results.sort((a, b) =>
      (b.score || 0) - (a.score || 0) || fuzzyMatch(ql, b.title) - fuzzyMatch(ql, a.title),
    ).slice(0, 20)
  }, [debouncedQuery, indexedData])

  const groups = useMemo(() => groupResultsByCategory(results), [results])
  const orderedResults = useMemo(() => groups.flatMap((group) => group.results), [groups])

  useEffect(() => {
    resultsRef.current?.querySelector("[data-selected=true]")?.scrollIntoView({ block: "nearest" })
  }, [selectedIndex, orderedResults])

  function handleSelect(result: SearchResult) {
    if (result.type === "project") {
      workspace.openProject(result.id.slice("project-".length))
    } else if (result.type === "command") {
      if (result.id === "cmd-settings") {
        window.dispatchEvent(new CustomEvent("open-explorer", { detail: { tab: "settings" } }))
      } else if (result.link?.startsWith("/")) {
        workspace.navigate(result.link)
      } else if (result.link) {
        window.location.href = result.link
      }
    } else {
      onNavigate(result.id)
    }
    onClose()
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.nativeEvent.isComposing || !orderedResults.length) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const step = event.key === "ArrowDown" ? 1 : -1
      setSelectedIndex((index) => (index + step + orderedResults.length) % orderedResults.length)
    }
    if (event.key === "Enter" && orderedResults[selectedIndex]) {
      event.preventDefault()
      handleSelect(orderedResults[selectedIndex])
    }
  }

  return (
    <WorkspaceDialog id="workspace-search" title="Quick Open" className="workspace-search-dialog" onClose={onClose}>
      <label className="workspace-search-field">
        <Search size={18} aria-hidden="true" />
        <input data-dialog-focus type="search" autoComplete="off" value={query} aria-label="Search portfolio"
          onChange={(event) => { setQuery(event.target.value); setSelectedIndex(0) }}
          onKeyDown={handleKeyDown} placeholder="Search projects, skills, and more" />
      </label>
      <div className="workspace-search-results" ref={resultsRef}>
        <ResultList groups={groups} selectedIndex={selectedIndex} onSelect={handleSelect} />
      </div>
      <div className="workspace-search-footer" role="status">{results.length} {results.length === 1 ? "result" : "results"}</div>
    </WorkspaceDialog>
  )
}

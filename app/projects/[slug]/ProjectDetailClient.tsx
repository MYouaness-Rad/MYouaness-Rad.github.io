"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { useResumeData } from "@/hooks/useResumeData"
import { Project } from "@/types/resume"
import { config } from "@/lib/config"
import ReadingProgress from "./components/ReadingProgress"
import ProjectHeader from "./components/ProjectHeader"
import TableOfContents from "./components/TableOfContents"
import ProjectMetadata from "./components/ProjectMetadata"
import ProjectContent from "./components/ProjectContent"
import ScrollToTop from "./components/ScrollToTop"
import GiscusComments from "./components/GiscusComments"
import { useProjectScroll } from "./components/useProjectScroll"
import "./styles/reader.css"
import "./styles/print.css"

export default function ProjectDetailClient() {
  const { slug } = useParams<{ slug: string }>()
  return <ProjectDocument key={slug} slug={slug} />
}

function ProjectDocument({ slug }: { slug: string }) {
  const router = useRouter()
  const { resumeData } = useResumeData()

  const [markdownContent, setMarkdownContent] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [project, setProject] = useState<Project | null>(null)

  const [outlineOpen, setOutlineOpen] = useState(false)
  const readerRef = useRef<HTMLDivElement>(null)
  const articleRef = useRef<HTMLElement>(null)
  const documentContent = loading || error ? "" : markdownContent
  const { headingTree, activeId, progress, followFragment, onArticleClick } = useProjectScroll(
    readerRef, articleRef, documentContent, Boolean(project),
  )

  const selectHeading = useCallback((hash: string) => {
    const navigated = followFragment(hash)
    if (navigated) setOutlineOpen(false)
    return navigated
  }, [followFragment])

  // Helper to extract repo info from GitHub URL
  const getRepoInfo = (url?: string) => {
    if (!url) return null
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/)
    if (!match) return null
    return {
      owner: match[1],
      name: match[2],
      fullRepo: `${match[1]}/${match[2]}`
    }
  }

  // Find project by slug
  useEffect(() => {
    if (resumeData?.projects) {
      const found = resumeData.projects.find((p: any) => p.slug === slug)
      setProject(found || null)
      
      if (!found) {
        setError("Project not found")
        setLoading(false)
      }
    }
  }, [resumeData, slug])

  // Fetch portfolio content (from backend if private, from GitHub if public)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const fetchPortfolio = async () => {
      if (!project) return

      setLoading(true)
      setError(null)

      try {
        // Check if project is private - fetch from backend
        if (project.isPrivateRepo) {
          const portfolioUrl = `${config.API_BASE_URL}${config.ENDPOINTS.PORTFOLIO}&slug=${project.slug}`
          const response = await fetch(portfolioUrl, { signal })
          if (!response.ok) throw new Error(`Portfolio request failed (${response.status})`)

          const result = await response.json()
          if (typeof result.content !== "string" || !result.content.trim()) {
            throw new Error("Portfolio content is empty or missing")
          }

          if (signal.aborted) return
          setMarkdownContent(result.content)
          setLoading(false)
          return
        }

        // Public repo - fetch from GitHub
        if (!project.githubUrl) {
          setError("Project does not have a GitHub repository")
          setLoading(false)
          return
        }

        const repoInfo = getRepoInfo(project.githubUrl)
        if (!repoInfo) {
          setError("Invalid GitHub URL")
          setLoading(false)
          return
        }

        // Try portfolio.md (lowercase) from main branch first
        let portfolioUrl = `https://raw.githubusercontent.com/${repoInfo.fullRepo}/main/portfolio.md`
        let response = await fetch(portfolioUrl, { signal })
        
        // Try PORTFOLIO.md (uppercase) if lowercase doesn't exist
        if (!response.ok) {
          portfolioUrl = `https://raw.githubusercontent.com/${repoInfo.fullRepo}/main/PORTFOLIO.md`
          response = await fetch(portfolioUrl, { signal })
        }
        
        // Try master branch with lowercase
        if (!response.ok) {
          portfolioUrl = `https://raw.githubusercontent.com/${repoInfo.fullRepo}/master/portfolio.md`
          response = await fetch(portfolioUrl, { signal })
        }
        
        // Try master branch with uppercase
        if (!response.ok) {
          portfolioUrl = `https://raw.githubusercontent.com/${repoInfo.fullRepo}/master/PORTFOLIO.md`
          response = await fetch(portfolioUrl, { signal })
        }
        
        if (!response.ok) {
          throw new Error("portfolio.md or PORTFOLIO.md not found in repository")
        }
        
        const text = await response.text()
        if (signal.aborted) return
        setMarkdownContent(text)
        setLoading(false)
      } catch (err) {
        if (signal.aborted) return
        console.error("Error fetching portfolio:", err)
        setError("Failed to load project portfolio")
        setLoading(false)
      }
    }

    if (project) {
      void fetchPortfolio()
    }
    return () => controller.abort()
  }, [project])

  // Loading state
  if (loading && !project) {
    return (
      <div className="editor-state">
        <div className="text-center">
          <div className="animate-spin rounded-full size-9 border-b-2 border-[var(--workspace-accent)] mx-auto mb-4"></div>
          <p>Loading project details...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (!project) {
    return (
      <div className="editor-state">
        <div className="editor-panel max-w-md p-6 text-center">
          <p className="text-[var(--vscode-error)] text-xl mb-2">
            {error || "Project not found"}
          </p>
          <p className="mb-6 text-sm text-[var(--vscode-text-muted)]">This project file could not be found.</p>
          <button
            onClick={() => router.push("/#projects")}
            className="editor-control rounded px-4 py-2 text-sm"
          >
            ← Back to Projects
          </button>
        </div>
      </div>
    )
  }

  const company = resumeData?.experience?.find((experience) => experience.projects?.includes(slug))?.company

  return (
    <div className="project-reader project-theme">
      <ProjectHeader
        projectName={project.name}
        hasOutline={headingTree.length > 0}
        outlineOpen={outlineOpen}
        onToggleOutline={() => setOutlineOpen(!outlineOpen)}
      />
      <ReadingProgress progress={progress} />
      <div className="project-reader-body">
        <TableOfContents
          headingTree={headingTree}
          activeId={activeId}
          mobileOpen={outlineOpen}
          onSelect={selectHeading}
        />
        <div id="main-content" className="project-reader-scroll" ref={readerRef} role="region" aria-label="Case study" tabIndex={0}>
          <div className="project-reader-document">
            <ProjectMetadata project={project} company={company} hasDocument={headingTree.some((heading) => heading.level === 1)} />
            {loading ? (
              <p className="project-reader-message" role="status">Loading case study…</p>
            ) : error ? (
              <div className="project-reader-message space-y-2" role="status">
                <p className="font-medium">Case study unavailable</p>
                <p>The project summary is available above.</p>
                {project.githubUrl && !project.isPrivateRepo && (
                  <a className="editor-link" href={project.githubUrl} target="_blank" rel="noopener noreferrer">View on GitHub</a>
                )}
              </div>
            ) : (
              <ProjectContent markdownContent={documentContent} articleRef={articleRef} onClick={onArticleClick} />
            )}

            {!loading && !error && !project.isPrivateRepo && (
              <GiscusComments projectName={project.name} githubUrl={project.githubUrl} />
            )}

            <footer className="project-reader-footer">
              <Link className="project-reader-action" href="/#projects">
                <ChevronLeft aria-hidden="true" size={16} /> All projects
              </Link>
            </footer>
          </div>
        </div>
      </div>
      <ScrollToTop threshold={300} mainElementId="main-content" />
    </div>
  )
}

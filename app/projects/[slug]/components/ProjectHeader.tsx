"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronLeft, ListTree, Share2, Printer } from "lucide-react"

interface ProjectHeaderProps {
  projectName: string
  hasOutline: boolean
  outlineOpen: boolean
  onToggleOutline: () => void
}

export default function ProjectHeader({ projectName, hasOutline, outlineOpen, onToggleOutline }: ProjectHeaderProps) {
  const [shareStatus, setShareStatus] = useState("")

  async function share() {
    const url = window.location.href
    setShareStatus("")
    try {
      if (navigator.share) {
        await navigator.share({ title: projectName, url })
      } else {
        await navigator.clipboard.writeText(url)
        setShareStatus("Link copied")
      }
    } catch (error) {
      if (!(error instanceof Error) || error.name !== "AbortError") setShareStatus("Couldn’t share link")
    }
  }

  return (
    <header className="project-preview-bar">
      <Link className="project-reader-action" href="/#projects">
        <ChevronLeft aria-hidden="true" size={16} /> Projects
      </Link>
      <div className="project-preview-actions">
        <span className="project-preview-label" data-idle={!shareStatus} role="status">{shareStatus || "Markdown Preview"}</span>
        {hasOutline && (
          <button
            type="button"
            className="project-reader-action project-outline-toggle"
            onClick={onToggleOutline}
            aria-expanded={outlineOpen}
            aria-controls="case-study-outline"
          >
            <ListTree aria-hidden="true" size={16} /> Outline
          </button>
        )}
        <button type="button" className="project-reader-action" onClick={share} aria-label="Share case study" title="Share case study">
          <Share2 aria-hidden="true" size={16} />
        </button>
        <button type="button" className="project-reader-action" onClick={() => window.print()} aria-label="Print case study" title="Print case study">
          <Printer aria-hidden="true" size={16} />
        </button>
      </div>
    </header>
  )
}

"use client"

import Image from "next/image"
import { ArrowRight, Terminal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useWorkspace } from "@/context/WorkspaceContext"
import DownloadPDFResume from "./downloadResume"

interface HeroSectionProps {
  resumeData: {
    personalInfo: { name: string; summary?: string }
    highlights?: string
    skills?: { frameworks: string[]; languages: string[] }
  }
}

export default function HeroSection({ resumeData }: HeroSectionProps) {
  const workspace = useWorkspace()
  const summary = (resumeData.personalInfo.summary || resumeData.highlights)?.split(/(?<=\.)\s+/).slice(0, 2).join(" ")
  const stack = [...new Set([...(resumeData.skills?.frameworks ?? []), ...(resumeData.skills?.languages ?? [])])].slice(0, 6)

  return (
    <div className="portfolio-hero">
      <div className="portfolio-hero-intro">
        <p className="portfolio-hero-role">Full-Stack Developer</p>
        <h1>{resumeData.personalInfo.name}</h1>
      </div>
      <div className="portfolio-hero-actions">
        <Button size="lg" asChild className="workspace-primary">
          <a href="/#projects" onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            workspace.navigate("/#projects")
          }}>View Projects <ArrowRight aria-hidden="true" /></a>
        </Button>
        <DownloadPDFResume />
        <Button variant="ghost" size="lg" onClick={workspace.openTerminal}>
          <Terminal aria-hidden="true" /> Discover AI Terminal
        </Button>
      </div>
      <div className="portfolio-portrait">
        <svg aria-hidden="true" className="absolute size-0" focusable="false">
          <defs>
            <filter id="portfolio-portrait-tone" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
              <feFlood className="portfolio-portrait-tint" result="portrait-accent" />
              <feBlend in="SourceGraphic" in2="portrait-accent" mode="luminosity" result="tinted-portrait" />
              <feComposite in="tinted-portrait" in2="SourceAlpha" operator="in" />
            </filter>
          </defs>
        </svg>
        <Image
          src="/images/hero-portrait.webp"
          alt={`Black-and-yellow illustrated portrait of ${resumeData.personalInfo.name}`}
          fill
          priority
          sizes="(min-width: 1024px) 45vw, (min-width: 560px) 512px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="portfolio-hero-summary">
        <p>{summary || "I build scalable web applications across the frontend, backend, and cloud."}</p>
        <ul aria-label="Technology stack">
          {stack.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
      </div>
    </div>
  )
}

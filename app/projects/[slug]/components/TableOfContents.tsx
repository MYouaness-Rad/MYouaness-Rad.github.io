"use client"

import { useMemo, useState, type MouseEvent } from "react"
import { ListTree, Search } from "lucide-react"
import { CollapsibleTOCItem } from "./CollapsibleTOC"
import type { Heading } from "./useProjectScroll"

interface TableOfContentsProps {
  headingTree: Heading[]
  activeId: string
  mobileOpen: boolean
  onSelect: (hash: string) => boolean
}

export default function TableOfContents({ headingTree, activeId, mobileOpen, onSelect }: TableOfContentsProps) {
  const [search, setSearch] = useState("")
  const query = search.trim().toLowerCase()
  const { filteredTree, matches } = useMemo(() => {
    const matches: Heading[] = []
    if (!query) return { filteredTree: headingTree, matches }

    function filter(nodes: Heading[]): Heading[] {
      return nodes.flatMap((node) => {
        const matching = node.text.toLowerCase().includes(query)
        if (matching) matches.push(node)
        const children = filter(node.children)
        return matching || children.length ? [{ ...node, children }] : []
      })
    }

    return { filteredTree: filter(headingTree), matches }
  }, [query, headingTree])

  if (!headingTree.length) return null

  function pickHeading(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    if (onSelect(`#${id}`)) event.preventDefault()
  }

  return (
    <aside id="case-study-outline" className="project-outline" data-mobile-open={mobileOpen}>
      <div className="project-outline-title">
        <ListTree size={15} aria-hidden="true" /> Outline
      </div>
      <label className="project-outline-search">
        <Search size={14} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && matches.length) onSelect(`#${matches[0].id}`)
            if (event.key === "Escape" && search) setSearch("")
          }}
          aria-label="Search case study headings"
          placeholder="Find a heading…"
        />
      </label>
      <nav aria-label="Case study outline" className="project-outline-nav">
        {filteredTree.length ? (
          <ul className="project-outline-list">
            {filteredTree.map((node) => (
              <CollapsibleTOCItem key={node.id} node={node} activeId={activeId} onSelect={pickHeading} searching={Boolean(query)} />
            ))}
          </ul>
        ) : (
          <p role="status" className="project-outline-empty">No headings found</p>
        )}
      </nav>
    </aside>
  )
}

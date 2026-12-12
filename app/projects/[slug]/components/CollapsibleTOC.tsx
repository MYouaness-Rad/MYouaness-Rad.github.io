"use client"

import { useState, type MouseEvent } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import type { Heading } from "./useProjectScroll"

interface CollapsibleTOCProps {
  node: Heading
  activeId: string
  onSelect: (event: MouseEvent<HTMLAnchorElement>, id: string) => void
  searching: boolean
}

export function CollapsibleTOCItem({ node, activeId, onSelect, searching }: CollapsibleTOCProps) {
  const [expanded, setExpanded] = useState(node.level < 3)
  const hasChildren = node.children.length > 0
  const open = expanded || searching

  return (
    <li>
      <div className="project-outline-row">
        {hasChildren && !searching ? (
          <button
            type="button"
            aria-label={`${open ? "Collapse" : "Expand"} ${node.text}`}
            aria-expanded={open}
            aria-controls={`outline-${node.id}`}
            onClick={() => setExpanded(!expanded)}
          >
            {open ? <ChevronDown size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
          </button>
        ) : (
          <span aria-hidden="true" />
        )}
        <a href={`#${node.id}`} onClick={(event) => onSelect(event, node.id)} aria-current={activeId === node.id ? "location" : undefined}>
          {node.text}
        </a>
      </div>
      {hasChildren && (
        <ul id={`outline-${node.id}`} className="project-outline-list" hidden={!open}>
          {node.children.map((child) => (
            <CollapsibleTOCItem key={child.id} node={child} activeId={activeId} onSelect={onSelect} searching={searching} />
          ))}
        </ul>
      )}
    </li>
  )
}

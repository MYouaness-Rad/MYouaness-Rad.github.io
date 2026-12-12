"use client"

import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { ChevronRight, ChevronDown } from "lucide-react"
import { slugify } from "@/lib/utils"

interface TreeItemProps {
  id: string
  name: string
  icon: LucideIcon
  color?: string
  isActive?: boolean
  onClick: (id: string) => void
  className?: string
  showActiveIndicator?: boolean
  children?: ReactNode
  isExpanded?: boolean
  onToggleExpand?: (id: string) => void
}

export default function TreeItem({
  id, name, icon: Icon, color, isActive = false, onClick, className = "",
  showActiveIndicator = true, children, isExpanded = false, onToggleExpand,
}: TreeItemProps) {
  return (
    <div>
      <div
        data-active={isActive || undefined}
        className={`workspace-tree-row flex items-stretch rounded-sm transition-colors ${className}`}
      >
        {onToggleExpand && (
          <button type="button" className="shrink-0 px-1.5" onClick={() => onToggleExpand(id)}
            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${name}`} aria-expanded={isExpanded}>
            {isExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        )}
        <button type="button" onClick={() => onClick(slugify(id))}
          aria-current={isActive ? "location" : undefined}
          className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left text-xs">
          <Icon size={14} aria-hidden="true" className="shrink-0"
            style={{ color: isActive ? "currentColor" : color || "var(--sidebar-text-muted)" }} />
          <span className="truncate">{name}</span>
          {isActive && showActiveIndicator && <span aria-hidden="true" className="ml-auto size-1 shrink-0 rounded-full bg-current" />}
        </button>
      </div>
      {isExpanded && children && <div className="ml-4">{children}</div>}
    </div>
  )
}

"use client"

import { useEffect, useRef, type MouseEvent } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { FileCode2, FileText, GitBranch, Settings, X } from "lucide-react"
import { useWorkspace } from "@/context/WorkspaceContext"
import { useAuth } from "@/context/AuthContext"

const normalize = (path: string) => path === "/" ? "/" : path.replace(/\/$/, "")

export default function Header() {
  const pathname = normalize(usePathname() || "/")
  const workspace = useWorkspace()
  const { isAuthenticated } = useAuth()
  const listRef = useRef<HTMLElement>(null)

  const tabs = [
    { label: "mina-youaness-resume.tsx", path: "/", Icon: FileCode2, slug: null },
    isAuthenticated
      ? { label: "admin.md", path: "/admin/", Icon: Settings, slug: null }
      : { label: "signin.md", path: "/signin/", Icon: FileText, slug: null },
    { label: "activity.log", path: "/github/", Icon: GitBranch, slug: null },
    ...workspace.projectTabs.map((slug) => ({ label: `${slug}.md`, path: `/projects/${slug}/`, Icon: FileText, slug })),
  ]
  if (pathname === "/case-study") tabs.push({ label: "portfolio.md", path: "/case-study/", Icon: FileText, slug: null })

  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>("[data-selected=true]")
    if (!list || !active) return
    const item = active.getBoundingClientRect()
    const viewport = list.getBoundingClientRect()
    if (item.left < viewport.left) list.scrollLeft -= viewport.left - item.left
    if (item.right > viewport.right) list.scrollLeft += item.right - viewport.right
  }, [pathname, workspace.projectTabs])

  function navigate(event: MouseEvent<HTMLAnchorElement>, path: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    workspace.navigate(path)
  }

  return (
    <nav className="workspace-files" ref={listRef} aria-label="Open files">
      {tabs.map(({ label, path, Icon, slug }) => {
        const active = normalize(path) === pathname
        return (
          <div className="workspace-file-tab" key={path} data-selected={active}>
            <Link href={path} onClick={(event) => navigate(event, path)} aria-current={active ? "page" : undefined} title={label}>
              <Icon aria-hidden="true" size={15} />
              <span>{label}</span>
            </Link>
            {slug && (
              <button type="button" className="workspace-action" title={`Close ${label}`} aria-label={`Close ${label}`} onClick={() => workspace.closeProject(slug)}>
                <X aria-hidden="true" size={15} />
              </button>
            )}
          </div>
        )
      })}
    </nav>
  )
}

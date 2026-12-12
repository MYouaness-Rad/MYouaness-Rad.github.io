"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { X } from "lucide-react"
import { useCompactWorkspace } from "@/hooks/useCompactWorkspace"
import { useVisibleViewport } from "@/hooks/useVisibleViewport"

export default function WorkspaceDialog({ id, title, className = "", onClose, children }: {
  id: string
  title: string
  className?: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const compact = useCompactWorkspace()
  const viewport = useVisibleViewport(compact)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>("[data-dialog-focus]")?.focus()
    return () => { if (dialog.open) dialog.close() }
  }, [])

  function dismiss() {
    ref.current?.close()
    onClose()
  }

  return (
    <dialog
      id={id}
      ref={ref}
      className={`workspace-dialog ${className}`}
      style={viewport ? { top: viewport.top, height: viewport.height } : undefined}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => { event.preventDefault(); dismiss() }}
      onClick={(event) => { if (event.currentTarget === event.target) dismiss() }}
    >
      <div className="workspace-dialog-body">
        <header className="workspace-dialog-header">
          <h2 id={`${id}-title`}>{title}</h2>
          <button type="button" className="workspace-action workspace-icon-action" onClick={dismiss} aria-label={`Close ${title}`}>
            <X aria-hidden="true" size={19} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

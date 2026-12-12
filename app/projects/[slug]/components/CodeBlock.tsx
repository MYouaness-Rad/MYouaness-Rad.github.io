"use client"

import { useRef, useState, type ReactNode } from "react"
import { Check, Copy } from "lucide-react"

export function CodeBlock({ children, language }: { children: ReactNode; language?: string }) {
  const codeRef = useRef<HTMLPreElement>(null)
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle")

  async function copyCode() {
    if (!codeRef.current) return
    try {
      await navigator.clipboard.writeText(codeRef.current.textContent ?? "")
      setCopyStatus("copied")
    } catch {
      setCopyStatus("failed")
    }
  }

  return (
    <div className="project-code-block">
      <div className="project-file-bar">
        <span className="flex-1">{language ?? "Plain text"}</span>
        <button type="button" className="project-reader-action" onClick={copyCode} aria-label="Copy code">
          {copyStatus === "copied" ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
          <span aria-live="polite">
            {copyStatus === "copied" ? "Copied" : copyStatus === "failed" ? "Retry copy" : "Copy"}
          </span>
        </button>
      </div>
      <pre ref={codeRef} tabIndex={0}>{children}</pre>
    </div>
  )
}

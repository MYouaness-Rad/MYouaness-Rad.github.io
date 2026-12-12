"use client"

import { useEffect, useState } from "react"
import { sections } from "@/lib/commands/contract"

export function useActiveSection(pathname: string) {
  const [active, setActive] = useState<(typeof sections)[number]>("hero")

  useEffect(() => {
    if (pathname !== "/") return
    const editor = document.getElementById("portfolio-editor")
    if (!editor) return
    const files = sections.flatMap(section => {
      const node = document.getElementById(section)
      return node ? [{ section, node }] : []
    })
    let frame: number | undefined

    function track() {
      if (frame !== undefined) return
      frame = requestAnimationFrame(() => {
        frame = undefined
        const threshold = editor!.getBoundingClientRect().top + 100
        const current = files.findLast(file => file.node.getBoundingClientRect().top <= threshold)
        setActive(current?.section ?? "hero")
      })
    }

    track()
    editor.addEventListener("scroll", track, { passive: true })
    window.addEventListener("resize", track)
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      editor.removeEventListener("scroll", track)
      window.removeEventListener("resize", track)
    }
  }, [pathname])

  return active
}

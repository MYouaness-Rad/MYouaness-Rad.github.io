"use client"

import { useEffect, useState } from "react"

export function useVisibleViewport(enabled: boolean) {
  const [viewport, setViewport] = useState<{ height: number; top: number }>()
  useEffect(() => {
    const visual = window.visualViewport
    if (!enabled || !visual) return
    const update = () => setViewport({ height: visual.height, top: visual.offsetTop })
    update()
    visual.addEventListener("resize", update)
    visual.addEventListener("scroll", update)
    return () => {
      visual.removeEventListener("resize", update)
      visual.removeEventListener("scroll", update)
    }
  }, [enabled])
  return enabled ? viewport : undefined
}

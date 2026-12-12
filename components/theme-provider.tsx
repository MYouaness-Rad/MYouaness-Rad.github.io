"use client"

import { useEffect } from "react"
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes"
import { themes } from "@/lib/commands/contract"

export default function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  useEffect(() => {
    try {
      const font = localStorage.getItem("fontSize")
      const size = font === "small" ? "14px" : font === "large" ? "18px" : "16px"
      document.documentElement.style.setProperty("--base-font-size", size)
    } catch {
      // The CSS default applies when storage is unavailable.
    }
  }, [])

  return (
    <NextThemesProvider {...props} attribute="class" defaultTheme="dark" enableSystem={false}
      themes={[...themes]} storageKey="theme" disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  )
}

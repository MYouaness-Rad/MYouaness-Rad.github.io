"use client"

import { useEffect } from "react"
import { useAuth } from "@/context/AuthContext"
import { Button } from "@/components/ui/button"

export default function SignInPage() {
  const { openAuthTerminal } = useAuth()

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const modifier = navigator.platform.toUpperCase().includes("MAC") ? event.metaKey : event.ctrlKey
      if (modifier && event.shiftKey && event.key.toUpperCase() === "A" && !document.querySelector("dialog:modal")) {
        event.preventDefault()
        openAuthTerminal()
      }
    }

    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openAuthTerminal])

  return (
    <section className="editor-state">
      <div className="editor-panel workspace-signin-page">
        <h1 className="text-3xl font-semibold">Authentication required</h1>
        <p>Sign in to access the admin panel.</p>
        <Button className="workspace-primary" onClick={openAuthTerminal}>Sign in</Button>
        <p className="workspace-signin-shortcut"><kbd>Ctrl/⌘ + Shift + A</kbd></p>
      </div>
    </section>
  )
}

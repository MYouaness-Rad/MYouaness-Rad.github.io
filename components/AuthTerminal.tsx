"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Terminal } from "lucide-react"
import WorkspaceDialog from "./WorkspaceDialog"
import { Button } from "./ui/button"

export default function AuthTerminal({ onLogin, onClose }: {
  onLogin: (username: string, password: string, signal?: AbortSignal) => Promise<boolean>
  onClose: () => void
}) {
  const router = useRouter()
  const request = useRef<AbortController | null>(null)
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => () => request.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
    const fields = new FormData(event.currentTarget)
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError("")

    try {
      const success = await onLogin(String(fields.get("username")), String(fields.get("password")), controller.signal)
      if (controller.signal.aborted) return
      if (success) {
        onClose()
        router.push("/admin/")
        return
      }
      setError("Unable to sign in. Check your credentials and try again.")
    } catch {
      if (!controller.signal.aborted) setError("Unable to sign in. Try again.")
    } finally {
      if (!controller.signal.aborted) {
        request.current = null
        setPending(false)
      }
    }
  }

  return (
    <WorkspaceDialog id="workspace-sign-in" title="Sign in" className="workspace-auth-dialog" onClose={onClose}>
      <form onSubmit={submit} className="workspace-auth-form" aria-busy={pending}>
        <p><Terminal size={16} aria-hidden="true" /> Portfolio admin</p>
        <label htmlFor="admin-username">Username</label>
        <input id="admin-username" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required data-dialog-focus />
        <label htmlFor="admin-password">Password</label>
        <div className="workspace-password-field">
          <input id="admin-password" name="password" autoComplete="current-password" type={visible ? "text" : "password"} required />
          <button className="workspace-action workspace-icon-action" type="button" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </div>
        {error && <p className="workspace-auth-error" role="alert">{error}</p>}
        <Button type="submit" size="lg" className="workspace-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
      </form>
    </WorkspaceDialog>
  )
}

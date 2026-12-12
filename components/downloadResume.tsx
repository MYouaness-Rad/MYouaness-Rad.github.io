"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { downloadResume } from "@/lib/commands/download-resume"
import { Button } from "./ui/button"

export default function DownloadPDFResume() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleDownload() {
    setLoading(true)
    setError("")
    try {
      await downloadResume()
    } catch {
      setError("Could not generate the résumé. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Button variant="outline" size="lg" onClick={handleDownload} disabled={loading}>
        <Download aria-hidden="true" />
        {loading ? "Generating PDF…" : "Download Résumé"}
      </Button>
      {error && <p role="alert" className="mt-2 text-sm">{error}</p>}
    </div>
  )
}

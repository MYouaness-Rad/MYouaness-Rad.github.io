"use client"

import React from "react"
import GitHubActivity from "@/components/GitHubActivity"

export default function GitHubPage() {
  const username = "MYouaness-Rad" // replace with the GitHub username you want to show
  // Email addresses associated with this GitHub account
  const emails = ["minaragaie@hotmail.com", "myouaness@radwell.com"]

  return (
    <div className="editor-route bg-[var(--vscode-bg)] text-[var(--vscode-text)]">
      <GitHubActivity username={username} emails={emails} />
    </div>
  )
}

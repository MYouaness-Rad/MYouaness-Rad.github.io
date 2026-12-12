"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Eye, CheckCircle, Loader2 } from "lucide-react"
import WorkspaceDialog from "@/components/WorkspaceDialog"
import { CommitHistory } from "./types"

interface VersionHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  commitHistory: CommitHistory[]
  currentCommitIndex: number
  isLoadingHistory: boolean
  onPreviewCommit: (commitSha: string) => void
  onRestoreCommit: (commitSha: string) => void
  onSetCurrentCommitIndex: (index: number) => void
}

export default function VersionHistoryModal({
  isOpen,
  onClose,
  commitHistory,
  currentCommitIndex,
  isLoadingHistory,
  onPreviewCommit,
  onRestoreCommit,
  onSetCurrentCommitIndex
}: VersionHistoryModalProps) {
  if (!isOpen) return null

  return (
    <WorkspaceDialog id="admin-history" title="Version history" onClose={onClose}>
      <div className="admin-modal-content">
          {isLoadingHistory ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--workspace-accent-text)]" />
              <span className="ml-2 text-[var(--vscode-text)]">Loading version history...</span>
            </div>
          ) : commitHistory.length === 0 ? (
            <div className="text-center py-8 text-[var(--vscode-text-muted)]">
              No version history available
            </div>
          ) : (
            <div className="space-y-3">
              {commitHistory.map((commit, index) => (
                <div
                  key={commit.sha}
                  className={`p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                    index === currentCommitIndex
                      ? 'border-[var(--workspace-accent-text)] bg-[var(--workspace-accent)]/10'
                      : 'border-[var(--vscode-border)] hover:border-[var(--workspace-accent-text)] hover:bg-[var(--vscode-tab)]'
                  }`}
                  onClick={() => {
                    onSetCurrentCommitIndex(index)
                    onPreviewCommit(commit.sha)
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 basis-36 break-words">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-2 h-2 rounded-full ${
                          index === currentCommitIndex ? 'bg-[var(--workspace-accent)]' : 'bg-[#4ec9b0]'
                        }`} />
                        <span className="text-sm font-mono text-[var(--vscode-text-muted)]">
                          {commit.sha.substring(0, 7)}
                        </span>
                        {index === currentCommitIndex && (
                          <Badge className="workspace-primary text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                      <p className="text-[var(--vscode-text)] text-sm mb-1">{commit.message}</p>
                      <div className="flex items-center gap-4 text-xs text-[var(--vscode-text-muted)]">
                        <span>by {commit.author}</span>
                        <span>{new Date(commit.date).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          onPreviewCommit(commit.sha)
                        }}
                        className="border-[var(--vscode-border)] text-[var(--vscode-text)] hover:bg-[var(--vscode-tab)] hover:border-[var(--workspace-accent-text)]"
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        Preview
                      </Button>
                      {index !== currentCommitIndex && (
                        <Button
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            onRestoreCommit(commit.sha)
                            onClose()
                          }}
                          className="workspace-primary"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Restore
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </WorkspaceDialog>
  )
}

"use client"

import Link from "next/link"
import { AlertCircle, Eye, FileText, History, Keyboard, LogOut, Redo2, Search, Undo2 } from "lucide-react"
import { SaveStatusIndicator } from "@/components/SaveStatusIndicator"
import { SaveStatus, ErrorState, CommitHistory } from "./types"

interface AdminHeaderProps {
  // Header state
  username?: string | null
  searchQuery: string
  setSearchQuery: (query: string) => void
  showPreview: boolean
  setShowPreview: (show: boolean) => void
  showKeyboardShortcuts: boolean
  setShowKeyboardShortcuts: (show: boolean) => void
  
  // Save state
  saveStatus: SaveStatus
  lastSaved: Date | null
  hasUnsavedChanges: boolean
  onSaveNow: () => void
  
  // Version control state
  commitHistory: CommitHistory[]
  currentCommitIndex: number
  isLoadingHistory: boolean
  onUndo: () => void
  onRedo: () => void
  onShowHistory: () => void
  
  // Error and status state
  errorState: ErrorState
  isOffline: boolean
  retryQueue: any[]
  onRetryFailedSync: () => void
  
  // Cache and data state
  cacheHit: boolean
  isPreloading: boolean
  isValidating: boolean
  validationErrors: Record<string, string>
  validationWarnings: Record<string, string>
  onRefreshData: () => void
  onLoadSampleData: () => void
  onClearCache: () => void
  
  onLogout: () => void
}

export default function AdminHeader({
  username, searchQuery, setSearchQuery,
  showPreview, setShowPreview, showKeyboardShortcuts, setShowKeyboardShortcuts,
  saveStatus, lastSaved, hasUnsavedChanges, onSaveNow,
  commitHistory, currentCommitIndex, isLoadingHistory, onUndo, onRedo, onShowHistory,
  errorState, isOffline, retryQueue, onRetryFailedSync,
  cacheHit, isPreloading, isValidating, validationErrors, validationWarnings,
  onRefreshData, onLoadSampleData, onClearCache, onLogout,
}: AdminHeaderProps) {
  const issues = Object.keys(validationErrors).length
  const warnings = Object.keys(validationWarnings).length

  return (
    <header className="admin-workspace-header">
      <div className="admin-workspace-title">
        <div className="editor-file-icon"><FileText aria-hidden="true" size={22} /></div>
        <div className="min-w-0">
          <h1>Portfolio Admin</h1>
          {username && <p className="break-words">{username}</p>}
        </div>
        <button type="button" onClick={onLogout} className="workspace-action admin-sign-out">
          <LogOut aria-hidden="true" size={16} /> Sign out
        </button>
      </div>
      <div className="admin-workspace-toolbar">
        <label className="admin-workspace-search">
          <Search aria-hidden="true" size={17} />
          <input type="search" aria-label="Search resume data" placeholder="Search resume data" value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)} />
        </label>
        <div className="admin-workspace-tools">
          <button type="button" className="workspace-action" onClick={onUndo} disabled={currentCommitIndex >= commitHistory.length - 1 || isLoadingHistory}>
            <Undo2 aria-hidden="true" size={16} /> Undo
          </button>
          <button type="button" className="workspace-action" onClick={onRedo} disabled={currentCommitIndex <= 0 || isLoadingHistory}>
            <Redo2 aria-hidden="true" size={16} /> Redo
          </button>
          <button type="button" className="workspace-action" onClick={onShowHistory}>
            <History aria-hidden="true" size={16} /> History
          </button>
          <details className="admin-workspace-more">
            <summary className="workspace-action">More</summary>
            <div className="editor-panel">
              <button type="button" className="workspace-action" aria-pressed={showPreview} onClick={() => setShowPreview(!showPreview)}><Eye size={16} aria-hidden="true" /> Preview</button>
              <button type="button" className="workspace-action" onClick={() => setShowKeyboardShortcuts(!showKeyboardShortcuts)}><Keyboard size={16} aria-hidden="true" /> Shortcuts</button>
              <Link href="/" target="_blank" rel="noopener noreferrer" className="workspace-action">View résumé</Link>
              {process.env.NODE_ENV === "development" && (
                <>
                  <button type="button" className="workspace-action" onClick={onRefreshData}>Refresh data</button>
                  <button type="button" className="workspace-action" onClick={onLoadSampleData}>Load sample data</button>
                  {cacheHit && <button type="button" className="workspace-action" onClick={onClearCache}>Clear cache</button>}
                </>
              )}
            </div>
          </details>
        </div>
      </div>
      <div className="admin-workspace-feedback">
        <SaveStatusIndicator status={saveStatus} lastSaved={lastSaved} hasUnsavedChanges={hasUnsavedChanges} onSaveNow={onSaveNow} />
        {isOffline && <span>Offline</span>}
        {isPreloading && <span>Updating…</span>}
        {isValidating && <span>Validating…</span>}
        {issues > 0 && <span>{issues} validation {issues === 1 ? "error" : "errors"}</span>}
        {warnings > 0 && <span>{warnings} validation {warnings === 1 ? "warning" : "warnings"}</span>}
      </div>
      {errorState.hasError && (
        <div className="admin-workspace-error" role="alert">
          <AlertCircle aria-hidden="true" size={17} /><span>{errorState.message}</span>
          {retryQueue.length > 0 && <button type="button" className="workspace-action" onClick={onRetryFailedSync}>Retry</button>}
        </div>
      )}
    </header>
  )
}

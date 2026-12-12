import React from 'react'
import { Save, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

interface SaveStatusIndicatorProps {
  status: SaveStatus
  lastSaved: Date | null
  hasUnsavedChanges: boolean
  onSaveNow?: () => void
  className?: string
}

export function SaveStatusIndicator({
  status,
  lastSaved,
  hasUnsavedChanges,
  onSaveNow,
  className = '',
}: SaveStatusIndicatorProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'saving':
        return <Loader2 className="w-4 h-4 animate-spin text-[var(--workspace-accent-text)]" />
      case 'saved':
        return <CheckCircle className="w-4 h-4 text-[var(--workspace-accent-text)]" />
      case 'error':
        return <AlertCircle className="w-4 h-4 text-[var(--vscode-error)]" />
      default:
        return hasUnsavedChanges ? (
          <Save className="w-4 h-4 text-[var(--workspace-accent-text)]" />
        ) : null
    }
  }

  const getStatusText = () => {
    switch (status) {
      case 'saving':
        return 'Saving...'
      case 'saved':
        return lastSaved ? `Saved at ${lastSaved.toLocaleTimeString()}` : 'Saved'
      case 'error':
        return 'Save failed'
      default:
        return hasUnsavedChanges ? 'Unsaved changes' : 'All changes saved'
    }
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1" role="status">
        {getStatusIcon()}
        <span className={`text-sm font-medium ${status === "error" ? "text-[var(--vscode-error)]" : "text-[var(--vscode-text-muted)]"}`}>
          {getStatusText()}
        </span>
      </div>
      
      {hasUnsavedChanges && status === 'idle' && onSaveNow && (
        <button
          onClick={onSaveNow}
          className="workspace-primary min-h-11 px-3 text-xs rounded transition-colors"
        >
          Save Now
        </button>
      )}
    </div>
  )
}


"use client"

import WorkspaceDialog from "@/components/WorkspaceDialog"

interface KeyboardShortcutsModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function KeyboardShortcutsModal({ isOpen, onClose }: KeyboardShortcutsModalProps) {
  if (!isOpen) return null

  return (
    <WorkspaceDialog id="admin-shortcuts" title="Keyboard shortcuts" onClose={onClose}>
      <div className="admin-modal-content">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold text-[var(--vscode-text)] mb-3">General</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Save changes</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+S</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Search content</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+F</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Toggle preview</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+P</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Export resume</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+E</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Undo (Previous Version)</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+Z</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Redo (Next Version)</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+Y</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Version History</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">Ctrl+H</kbd>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-[var(--vscode-text)] mb-3">Navigation</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Personal Info</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">1</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Experience</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">2</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Skills</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">3</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Education</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">4</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Certifications</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">5</kbd>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-[var(--vscode-text-muted)]">Projects</span>
                  <kbd className="px-2 py-1 bg-[var(--vscode-tab)] border border-[var(--vscode-border)] rounded text-xs">6</kbd>
                </div>
              </div>
            </div>
          </div>
      </div>
    </WorkspaceDialog>
  )
}

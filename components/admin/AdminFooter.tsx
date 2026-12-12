import type { AdminStats } from "./types"

export default function AdminFooter({ stats }: { stats: AdminStats }) {
  return (
    <footer className="admin-workspace-footer">
      <span>{stats.experienceCount} roles</span>
      <span>{stats.skillCount} skills</span>
      <span>{stats.educationCount} education records</span>
    </footer>
  )
}

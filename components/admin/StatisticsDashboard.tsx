import { Award, Briefcase, Code, GraduationCap, Terminal } from "lucide-react"
import type { AdminStats } from "./types"

export default function StatisticsDashboard({ stats }: { stats: AdminStats }) {
  const counts = [
    { label: "Roles", value: stats.experienceCount, Icon: Briefcase },
    { label: "Skills", value: stats.skillCount, Icon: Code },
    { label: "Education", value: stats.educationCount, Icon: GraduationCap },
    { label: "Certifications", value: stats.certificationCount, Icon: Award },
    { label: "Projects", value: stats.projectCount, Icon: Terminal },
  ]

  return (
    <dl className="admin-workspace-stats">
      {counts.map(({ label, value, Icon }) => (
        <div className="editor-panel" key={label}>
          <dt><Icon aria-hidden="true" size={15} />{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

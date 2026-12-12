"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Briefcase, Code, GraduationCap, Award, Terminal, User } from "lucide-react"
import { ResumeData, AdminStats } from "./types"
import PersonalInfoTab from "./PersonalInfoTab"
import ExperienceTab from "./ExperienceTab"
import SkillsTab from "./SkillsTab"
import EducationTab from "./EducationTab"
import CertificationsTab from "./CertificationsTab"
import ProjectsTab from "./ProjectsTab"

const adminSections = [
  { id: "personal", label: "Personal", Icon: User },
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "skills", label: "Skills", Icon: Code },
  { id: "education", label: "Education", Icon: GraduationCap },
  { id: "certifications", label: "Certifications", Icon: Award },
  { id: "projects", label: "Projects", Icon: Terminal },
]

interface AdminTabsProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  resumeData: ResumeData | null
  onUpdateResumeData: (data: ResumeData) => void
  validationErrors: Record<string, string>
  validationWarnings: Record<string, string>
  stats: AdminStats
  editingExperience: number | null
  setEditingExperience: (index: number | null) => void
  editingProject: number | null
  setEditingProject: (index: number | null) => void
}

export default function AdminTabs({
  activeTab,
  setActiveTab,
  resumeData,
  onUpdateResumeData,
  validationErrors,
  validationWarnings,
  stats,
  editingExperience,
  setEditingExperience,
  editingProject,
  setEditingProject
}: AdminTabsProps) {
  if (!resumeData) return null

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <label className="admin-workspace-tab-select">
        Section
        <select value={activeTab} onChange={(event) => setActiveTab(event.target.value)}>
          {adminSections.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <TabsList className="editor-panel admin-workspace-tabs" aria-label="Resume sections">
        {adminSections.map(({ id, label, Icon }) => (
          <TabsTrigger key={id} value={id}><Icon aria-hidden="true" />{label}</TabsTrigger>
        ))}
      </TabsList>
      {/* Tab Content */}
      <div className="mt-6">
        <TabsContent value="personal" className="space-y-6">
          <PersonalInfoTab
            resumeData={resumeData}
            onUpdateResumeData={onUpdateResumeData}
            validationErrors={validationErrors}
            validationWarnings={validationWarnings}
          />
        </TabsContent>

        <TabsContent value="experience" className="space-y-6">
          <ExperienceTab
            resumeData={resumeData}
            onUpdateResumeData={onUpdateResumeData}
            editingExperience={editingExperience}
            setEditingExperience={setEditingExperience}
            validationErrors={validationErrors}
            validationWarnings={validationWarnings}
          />
        </TabsContent>

        <TabsContent value="skills" className="space-y-6">
          <SkillsTab
            resumeData={resumeData}
            onUpdateResumeData={onUpdateResumeData}
            validationErrors={validationErrors}
            validationWarnings={validationWarnings}
          />
        </TabsContent>

        <TabsContent value="education" className="space-y-6">
          <EducationTab
            resumeData={resumeData}
            onUpdateResumeData={onUpdateResumeData}
            validationErrors={validationErrors}
            validationWarnings={validationWarnings}
          />
        </TabsContent>

        <TabsContent value="certifications" className="space-y-6">
          <CertificationsTab
            resumeData={resumeData}
            onUpdateResumeData={onUpdateResumeData}
            validationErrors={validationErrors}
            validationWarnings={validationWarnings}
          />
        </TabsContent>

        <TabsContent value="projects" className="space-y-6">
          <ProjectsTab
            resumeData={resumeData}
            onUpdateResumeData={onUpdateResumeData}
            validationErrors={validationErrors}
            validationWarnings={validationWarnings}
            editingProject={editingProject}
            setEditingProject={setEditingProject}
          />
        </TabsContent>
      </div>
    </Tabs>
  )
}

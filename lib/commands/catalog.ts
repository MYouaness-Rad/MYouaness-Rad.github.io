import resume from "../../data/resume.json"
import { itemSchema } from "./contract"
export { hasTechnology, normalize, searchCatalog } from "./catalog-search"

export const projectSlugs = resume.projects.flatMap(project => project.slug ? [project.slug] : [])

export const publicCatalog = [
  ...resume.projects.flatMap(project => project.slug ? [{
    id: project.slug, kind: "projects", title: project.name, description: project.description,
    tags: project.technologies, slug: project.slug,
  }] : []),
  ...resume.experience.map(role => ({
    id: `experience-${role.id}`, kind: "experience", title: `${role.title} · ${role.company}`,
    description: role.description, tags: role.technologies,
  })),
  ...Object.entries(resume.skills).map(([category, tags]) => ({
    id: `skills-${category}`, kind: "skills", title: category.replace(/([a-z])([A-Z])/g, "$1 $2"),
    description: "", tags,
  })),
  ...resume.education.map((entry, index) => ({
    id: `education-${index}`, kind: "education", title: entry.degree,
    description: `${entry.institution} · ${entry.year}`, tags: [],
  })),
  ...resume.certifications.map((entry, index) => ({
    id: `certifications-${index}`, kind: "certifications", title: entry.name,
    description: `${entry.issuer} · ${entry.status}`, tags: entry.skills,
  })),
].map(item => itemSchema.parse({
  ...item,
  description: item.description.slice(0, 1600),
  tags: item.tags.slice(0, 40),
}))

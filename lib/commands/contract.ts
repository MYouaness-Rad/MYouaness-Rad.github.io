import { z } from "zod"

export const sections = ["hero", "projects", "experience", "technologies", "education", "certifications", "contact"] as const
export const themes = ["dark", "light", "high-contrast", "monokai", "devtool"] as const
export const accents = ["default", "amber", "cyan", "violet"] as const
export const externalLinks = {
  github: "https://github.com/minaragaie",
  linkedin: "https://www.linkedin.com/in/minayouaness/",
  booking: "https://calendly.com/minayouaness/30min",
} as const

const slug = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const technology = z.string().trim().min(1).max(60)
export const toolInputs = {
  navigateToSection: z.object({ section: z.enum(sections) }).strict(),
  openProject: z.object({ slug }).strict(),
  closeProject: z.object({ slug }).strict(),
  filterProjects: z.object({ technology }).strict(),
  filterExperience: z.object({ technology }).strict(),
  clearFilters: z.object({}).strict(),
  searchPortfolio: z.object({ query: z.string().trim().min(1).max(160) }).strict(),
  getPortfolio: z.object({ collection: z.enum(["projects", "experience", "skills", "education", "certifications"]) }).strict(),
  compareExperience: z.object({ first: technology, second: technology }).strict(),
  setTheme: z.object({ theme: z.enum(themes) }).strict(),
  setAccentColor: z.object({ accent: z.enum(accents) }).strict(),
  setSidebar: z.object({ open: z.boolean() }).strict(),
  downloadResume: z.object({}).strict(),
  openExternal: z.object({ link: z.enum(["github", "linkedin", "booking"]) }).strict(),
  showContact: z.object({}).strict(),
  resetWorkspace: z.object({}).strict(),
  goBack: z.object({}).strict(),
  undo: z.object({}).strict(),
}
export type ToolName = keyof typeof toolInputs
export type ToolCall = { [Name in ToolName]: { name: Name; args: z.infer<(typeof toolInputs)[Name]> } }[ToolName]
export function parseTool(value: unknown): ToolCall | null {
  const envelope = z.object({ name: z.string(), args: z.unknown() }).strict().safeParse(value)
  if (!envelope.success || !Object.hasOwn(toolInputs, envelope.data.name)) return null
  const name = envelope.data.name as ToolName
  const args = toolInputs[name].safeParse(envelope.data.args)
  return args.success ? { name, args: args.data } as ToolCall : null
}

export const collectionSchema = toolInputs.getPortfolio.shape.collection
export const itemSchema = z.object({
  id: z.string().max(100),
  kind: collectionSchema,
  title: z.string().max(220),
  description: z.string().max(1600),
  tags: z.array(z.string().max(80)).max(40),
  slug: slug.optional(),
}).strict()
export type PortfolioItem = z.infer<typeof itemSchema>
export const resultSchema = z.object({
  message: z.string().max(2000),
  items: z.array(itemSchema).max(30).optional(),
  comparison: z.array(z.object({ technology, projects: z.number().int().nonnegative(), roles: z.number().int().nonnegative() }).strict()).max(2).optional(),
}).strict()
export type ToolResult = z.infer<typeof resultSchema>
export const contextSchema = z.object({
  route: z.enum(["home", "project", "other"]),
  section: z.enum(sections).nullable(),
  project: slug.nullable(),
  projectFilter: technology.nullable(),
  experienceFilter: technology.nullable(),
  theme: z.enum(themes),
  accent: z.enum(accents),
  sidebarOpen: z.boolean(),
  resultIds: z.array(z.string().max(100)).max(20),
}).strict()
export const commandRequest = z.object({
  version: z.literal(1),
  session: z.string().uuid(),
  command: z.string().trim().min(1).max(1500),
  context: contextSchema,
  history: z.array(z.object({ command: z.string().max(300), summary: z.string().max(300) }).strict()).max(6),
}).strict()
export const modelPlan = z.object({
  message: z.string().max(1200),
  itemIds: z.array(z.string().max(100)).max(20),
  actions: z.array(z.object({ name: z.string(), args: z.unknown() }).strict()).max(4),
}).strict()
export const commandEvent = z.discriminatedUnion("type", [
  z.object({ type: z.literal("status"), message: z.string().max(160) }).strict(),
  z.object({ type: z.literal("result"), result: resultSchema, actions: modelPlan.shape.actions }).strict(),
  z.object({ type: z.literal("error"), message: z.string().max(240) }).strict(),
  z.object({ type: z.literal("done") }).strict(),
])

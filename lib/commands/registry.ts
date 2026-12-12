import { parseTool, resultSchema, toolInputs, type ToolName } from "./contract"

type Policy = {
  description: string
  location: "browser" | "server"
  effect: "read" | "workspace" | "external"
  confirmation?: boolean
}

export const policies = {
  navigateToSection: { description: "Open a public portfolio section", location: "browser", effect: "workspace" },
  openProject: { description: "Open a project tab by its catalog slug", location: "browser", effect: "workspace" },
  closeProject: { description: "Close an existing project tab by its catalog slug", location: "browser", effect: "workspace" },
  filterProjects: { description: "Apply a technology filter to projects", location: "browser", effect: "workspace" },
  filterExperience: { description: "Apply a technology filter to experience", location: "browser", effect: "workspace" },
  clearFilters: { description: "Clear project and experience filters", location: "browser", effect: "workspace" },
  searchPortfolio: { description: "Search public portfolio records", location: "server", effect: "read" },
  getPortfolio: { description: "Browse a public portfolio collection", location: "server", effect: "read" },
  compareExperience: { description: "Compare how often two technologies appear", location: "server", effect: "read" },
  setTheme: { description: "Change the workspace theme", location: "browser", effect: "workspace" },
  setAccentColor: { description: "Change the workspace accent", location: "browser", effect: "workspace" },
  setSidebar: { description: "Show or hide the explorer", location: "browser", effect: "workspace" },
  downloadResume: { description: "Download the public résumé", location: "browser", effect: "external", confirmation: true },
  openExternal: { description: "Open an approved external destination", location: "browser", effect: "external", confirmation: true },
  showContact: { description: "Display public contact options", location: "browser", effect: "workspace" },
  resetWorkspace: { description: "Restore workspace defaults and close project tabs", location: "browser", effect: "workspace", confirmation: true },
  goBack: { description: "Return to the previous workspace view", location: "browser", effect: "workspace" },
  undo: { description: "Restore the last reversible workspace settings", location: "browser", effect: "workspace" },
} satisfies Record<ToolName, Policy>

export function getTool(name: ToolName) {
  const policy: Policy = policies[name]
  return { ...policy, name, input: toolInputs[name], output: resultSchema, permission: "public-portfolio" as const }
}

export function validateProposals(values: unknown[]) {
  if (values.length > 4) throw new Error("The command requested too many actions.")
  return values.map(value => {
    const call = parseTool(value)
    if (!call || getTool(call.name).location !== "browser") throw new Error("The command requested an unavailable action.")
    return call
  })
}

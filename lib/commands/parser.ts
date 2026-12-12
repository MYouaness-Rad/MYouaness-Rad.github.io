import { accents, externalLinks, parseTool, themes, type ToolCall } from "./contract"
import { publicCatalog, normalize } from "./catalog"

export type ParsedCommand = { kind: "actions"; actions: ToolCall[] } | { kind: "help" | "ai" } | { kind: "error"; message: string }

export function parseCommand(input: string): ParsedCommand {
  const [verb, ...words] = input.trim().split(/\s+/)
  const value = words.join(" ")
  const key = normalize(value)
  const command = verb.toLowerCase()
  const single = (name: string, args: unknown, usage: string): ParsedCommand => {
    const action = parseTool({ name, args })
    return action ? { kind: "actions", actions: [action] } : { kind: "error", message: `Usage: ${usage}` }
  }
  const noArgs = (name: string) => key ? { kind: "ai" } as const : single(name, {}, command)
  switch (command) {
    case "help": return key ? { kind: "ai" } : { kind: "help" }
    case "ls": return single("getPortfolio", { collection: key || "projects" }, "ls [projects|experience|skills|education|certifications]")
    case "open": {
      const project = publicCatalog.find(item => item.slug && (item.slug === key || normalize(item.title) === key))
      if (project) return single("openProject", { slug: project.slug }, "open <project>")
      if (["hero", "projects", "experience", "technologies", "education", "certifications", "contact"].includes(key)) {
        return single("navigateToSection", { section: key }, "open <section>")
      }
      return value.split(" ").length > 1 ? { kind: "ai" } : { kind: "error", message: "Usage: open <section or project slug>. Use ls for project names." }
    }
    case "close-project": return single("closeProject", { slug: key }, "close-project <slug>")
    case "filter": {
      const [collection, ...tag] = words
      if (collection === "projects" || collection === "experience") {
        return single(collection === "projects" ? "filterProjects" : "filterExperience", { technology: tag.join(" ") }, "filter projects|experience <technology>")
      }
      return key ? { kind: "ai" } : { kind: "error", message: "Usage: filter projects|experience <technology>" }
    }
    case "search": return single("searchPortfolio", { query: value }, "search <phrase>")
    case "compare": {
      const [first, second] = value.split(/\s+vs\.?\s+/i)
      return single("compareExperience", { first, second }, "compare <technology> vs <technology>")
    }
    case "theme": return single("setTheme", { theme: key }, `theme ${themes.join("|")}`)
    case "accent": return single("setAccentColor", { accent: key }, `accent ${accents.join("|")}`)
    case "external": return single("openExternal", { link: key }, `external ${Object.keys(externalLinks).join("|")}`)
    case "sidebar":
      return ["show", "hide"].includes(key) ? single("setSidebar", { open: key === "show" }, "sidebar show|hide") : { kind: "error", message: "Usage: sidebar show|hide" }
    case "clear-filters": return noArgs("clearFilters")
    case "resume": return noArgs("downloadResume")
    case "contact": return noArgs("showContact")
    case "back": return noArgs("goBack")
    case "undo": return noArgs("undo")
    case "reset-workspace": return noArgs("resetWorkspace")
    default: return { kind: "ai" }
  }
}

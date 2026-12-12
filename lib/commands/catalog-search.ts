import type { PortfolioItem } from "./contract"

export const normalize = (value: string) => value.trim().toLowerCase()
export const hasTechnology = (tags: readonly string[], technology: string) =>
  tags.some(tag => normalize(tag) === normalize(technology))

export function searchCatalog(items: PortfolioItem[], query: string) {
  const words = normalize(query).split(/\s+/)
  return items.filter(item => {
    const haystack = normalize([item.title, item.description, ...item.tags].join(" "))
    return words.every(word => haystack.includes(word))
  }).slice(0, 20)
}

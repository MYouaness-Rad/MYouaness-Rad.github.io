import type { GroupedResults, SearchResult } from "./types"

export function groupResultsByCategory(results: SearchResult[]): GroupedResults[] {
  const grouped = new Map<string, SearchResult[]>()
  for (const result of results) {
    const category = grouped.get(result.category)
    if (category) category.push(result)
    else grouped.set(result.category, [result])
  }
  return Array.from(grouped, ([category, matches]) => ({ category, results: matches }))
}

import { ArrowUpRight } from "lucide-react"
import type { PortfolioItem, ToolResult } from "@/lib/commands/contract"

export default function CommandResult({ result, onOpen }: {
  result: ToolResult
  onOpen: (item: PortfolioItem) => void
}) {
  return (
    <>
      <p className="whitespace-pre-wrap break-words">{result.message}</p>
      {!!result.items?.length && (
        <ul className="mt-2 grid gap-2 lg:grid-cols-2">
          {result.items.map(item => (
            <li key={item.id} className="min-w-0 rounded border border-[var(--vscode-border)] bg-[var(--vscode-tab)] p-3">
              <button type="button" onClick={() => onOpen(item)} className="inline-flex items-center gap-1 text-left font-medium text-[var(--workspace-accent-text)]">
                {item.title} <ArrowUpRight aria-hidden="true" size={12} />
              </button>
              {item.description && <p className="mt-1 break-words text-[var(--vscode-text-muted)]">{item.description}</p>}
              {!!item.tags.length && <ul aria-label="Technologies" className="mt-2 flex flex-wrap gap-1">
                {item.tags.map(tag => <li key={tag} className="rounded bg-[var(--vscode-sidebar)] px-1.5 py-0.5 text-xs">{tag}</li>)}
              </ul>}
            </li>
          ))}
        </ul>
      )}
      {result.comparison && <table className="mt-2 w-full text-left">
        <thead><tr><th scope="col">Technology</th><th scope="col">Projects</th><th scope="col">Roles</th></tr></thead>
        <tbody>{result.comparison.map(row => <tr key={row.technology}>
          <th scope="row">{row.technology}</th><td>{row.projects}</td><td>{row.roles}</td>
        </tr>)}</tbody>
      </table>}
    </>
  )
}

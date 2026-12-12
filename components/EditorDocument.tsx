import type { ReactNode } from "react"

export default function EditorDocument({ id, title, symbol, type = "const", children }: {
  id: string
  title: string
  symbol: string
  type?: "const" | "class" | "function"
  children: ReactNode
}) {
  return (
    <section id={id} className="editor-document" aria-labelledby={`${id}-heading`}>
      <div className="editor-document-body">
        <header className="editor-document-heading">
          <code className="editor-document-symbol" aria-hidden="true">
            <span>{type}</span> {symbol}{type === "function" ? "()" : ""}
          </code>
          <h2 id={`${id}-heading`}>{title}</h2>
        </header>
        {children}
      </div>
    </section>
  )
}

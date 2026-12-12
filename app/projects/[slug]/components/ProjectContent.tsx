"use client"

import { memo, type MouseEventHandler, type Ref } from "react"
import ReactMarkdown, { type Components } from "react-markdown"
import type { ElementContent, Root } from "hast"
import type { VFile } from "vfile"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import { Link2 } from "lucide-react"
import { CodeBlock } from "./CodeBlock"

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/[\s-]+/g, "-").replace(/^-|-$/g, "")
}

function headingText(nodes: ElementContent[]): string {
  return nodes.map((node) => {
    if (node.type === "text") return node.value
    if (node.type !== "element") return ""
    if (node.tagName === "img") return String(node.properties.alt ?? "")
    return headingText(node.children)
  }).join("")
}

// Keep the scoped section links issued by the earlier case-study viewer.
function rehypeProjectHeadings() {
  return (tree: Root, file: VFile) => {
    const source = String(file.value).split(/\r?\n/)
    const parents: { level: number; id: string }[] = []
    const ids = new Set<string>()

    for (const node of tree.children) {
      if (node.type !== "element" || !/^h[1-6]$/.test(node.tagName) || !node.position) continue

      const level = Number(node.tagName[1])
      const line = node.position.start.line - 1
      const text = headingText(node.children)
      const legacyTitle = source[line]?.match(/^#{1,6}\s+(.+)$/)?.[1] ?? text
      const slug = slugify(legacyTitle) || `section-${line}`
      while (parents.length && parents[parents.length - 1].level >= level) parents.pop()

      const parent = parents[parents.length - 1]
      const base = parent ? `${parent.id}-${slug}` : slug
      let id = base
      for (let suffix = 1; ids.has(id); suffix += 1) id = `${base}-${suffix}`
      ids.add(id)
      parents.push({ level, id })

      node.properties.id = id
      node.properties.dataProjectHeading = slugify(text) || slug
    }
  }
}

const MarkdownHeading: Components["h1"] = ({ node, children, id, ...props }) => {
  const Tag = (node?.tagName ?? "h1") as "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
  return (
    <Tag id={id} tabIndex={id ? -1 : undefined} {...props}>
      {children}
      {id && node?.properties.dataProjectHeading && (
        <a className="project-heading-link" href={`#${id}`} aria-label={`Link to ${headingText(node.children)}`}>
          <Link2 aria-hidden="true" size={16} />
        </a>
      )}
    </Tag>
  )
}

const markdownComponents: Components = {
  h1: MarkdownHeading,
  h2: MarkdownHeading,
  h3: MarkdownHeading,
  h4: MarkdownHeading,
  h5: MarkdownHeading,
  h6: MarkdownHeading,
  pre: ({ node, children, ...props }) => {
    const code = node?.children.find((child) => child.type === "element" && child.tagName === "code")
    if (!code || code.type !== "element") return <pre {...props}>{children}</pre>
    const language = String(code.properties.className ?? "").match(/(?:^|[\s,])language-([^\s,]+)/)?.[1]
    return <CodeBlock language={language}>{children}</CodeBlock>
  },
  table: ({ node, children, ...props }) => (
    <div className="project-table-scroll" role="region" aria-label="Markdown table" tabIndex={0}>
      <table {...props}>{children}</table>
    </div>
  ),
  img: ({ node, alt, ...props }) => <img {...props} alt={alt ?? ""} loading="lazy" decoding="async" />,
}

const remarkPlugins = [remarkGfm]
const rehypePlugins = [rehypeProjectHeadings, rehypeHighlight]

export default memo(function ProjectContent({
  markdownContent,
  articleRef,
  onClick,
}: {
  markdownContent: string
  articleRef: Ref<HTMLElement>
  onClick: MouseEventHandler<HTMLElement>
}) {
  return (
    <article className="project-markdown" aria-label="Case study Markdown" ref={articleRef} onClick={onClick}>
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={markdownComponents}>
        {markdownContent}
      </ReactMarkdown>
    </article>
  )
})

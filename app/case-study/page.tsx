import Link from "next/link"

export const metadata = {
  title: "AI-Native Portfolio | Mina Youaness",
  description: "How a static developer portfolio gained context-aware commands and typed application tools.",
}

export default function PortfolioCaseStudy() {
  return (
    <article className="editor-reading-doc">
      <Link href="/#projects" className="editor-link">← Projects</Link>
      <header className="space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">AI-Native Developer Portfolio</h1>
        <p className="text-[var(--vscode-text-muted)]">I built a command terminal that can navigate, search, and change workspace settings through the same actions as the portfolio’s controls.</p>
      </header>
      <section className="space-y-2">
        <h2 className="text-2xl font-semibold">Static frontend, separate AI service</h2>
        <p>GitHub Pages serves the Next.js export. The browser runs predictable commands locally. A Vercel function handles natural language with a small catalog derived from published portfolio data.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-2xl font-semibold">Typed actions and visitor control</h2>
        <p>The model proposes actions through a typed registry. The browser validates those proposals against the current workspace, runs approved actions in order, and asks before downloads, external navigation, or reset. A renderer turns validated catalog records into links, cards, and comparison tables.</p>
      </section>
      <section className="space-y-2">
        <h2 className="text-2xl font-semibold">Operating the terminal</h2>
        <p>Provider requests have bounded inputs, deadlines, and shared quotas. Cancellation clears pending actions. If the AI service is disabled or unavailable, visitors can still browse and use the terminal’s local commands.</p>
      </section>
    </article>
  )
}

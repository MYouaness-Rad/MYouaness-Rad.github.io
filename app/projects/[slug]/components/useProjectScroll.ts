"use client"

import { useCallback, useEffect, useState, type MouseEvent, type RefObject } from "react"

export interface Heading {
  id: string
  text: string
  level: number
  children: Heading[]
}

function getHeadingTree(elements: HTMLElement[]) {
  const roots: Heading[] = []
  const parents: Heading[] = []

  for (const element of elements) {
    const heading = {
      id: element.id,
      text: element.textContent ?? "",
      level: Number(element.tagName[1]),
      children: [],
    }
    while (parents.length && parents[parents.length - 1].level >= heading.level) parents.pop()
    const parent = parents[parents.length - 1]
    const siblings = parent ? parent.children : roots
    siblings.push(heading)
    parents.push(heading)
  }

  return roots
}

function findFragment(article: HTMLElement, hash: string) {
  let id: string
  try {
    id = decodeURIComponent(hash.slice(1))
  } catch {
    return undefined
  }
  if (!id) return undefined
  const exact = document.getElementById(id)
  if (exact && article.contains(exact)) return exact
  return Array.from(article.querySelectorAll<HTMLElement>("[data-project-heading]"))
    .find((element) => element.dataset.projectHeading === id)
}

export function useProjectScroll(
  scrollRef: RefObject<HTMLDivElement | null>,
  articleRef: RefObject<HTMLElement | null>,
  markdownContent: string,
  ready: boolean,
) {
  const [headingTree, setHeadingTree] = useState<Heading[]>([])
  const [activeId, setActiveId] = useState("")
  const [progress, setProgress] = useState(0)

  const scrollToFragment = useCallback((hash: string, focus: boolean) => {
    const reader = scrollRef.current
    const article = articleRef.current
    if (!reader || !article) return false
    const target = findFragment(article, hash)
    if (!target) return false

    const targetStyle = getComputedStyle(target)
    const offset = Number.parseFloat(targetStyle.scrollMarginTop) || 20
    const top = target.getBoundingClientRect().top - reader.getBoundingClientRect().top + reader.scrollTop - offset
    reader.scrollTo({ top })
    if (focus) target.focus({ preventScroll: true })
    return true
  }, [articleRef, scrollRef])

  const followFragment = useCallback((hash: string) => {
    if (!scrollToFragment(hash, true)) return false
    if (window.location.hash !== hash) window.history.pushState(window.history.state, "", hash)
    return true
  }, [scrollToFragment])

  const onArticleClick = useCallback((event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element ? event.target.closest("a") : null
    const hash = link?.getAttribute("href")
    if (hash?.startsWith("#") && followFragment(hash)) event.preventDefault()
  }, [followFragment])

  useEffect(() => {
    const reader = scrollRef.current
    if (!ready || !reader) return
    const article = articleRef.current
    const headings = Array.from(article?.querySelectorAll<HTMLElement>("[data-project-heading]") ?? [])
    setHeadingTree(getHeadingTree(headings))

    let frame = 0
    function update() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!reader) return
        const distance = reader.scrollHeight - reader.clientHeight
        setProgress(distance > 0 ? Math.max(0, Math.min(100, reader.scrollTop / distance * 100)) : 0)
        let active = ""
        const readingLine = reader.getBoundingClientRect().top + 58
        for (const heading of headings) {
          if (heading.getBoundingClientRect().top > readingLine) break
          active = heading.id
        }
        if (distance > 0 && reader.scrollTop >= distance - 1 && active) {
          active = headings[headings.length - 1].id
        }
        setActiveId(active)
      })
    }

    function restoreFragment() {
      if (window.location.hash) scrollToFragment(window.location.hash, false)
      else reader?.scrollTo({ top: 0 })
      update()
    }

    if (article && window.location.hash) restoreFragment()
    reader.addEventListener("scroll", update, { passive: true })
    window.addEventListener("hashchange", restoreFragment)
    const resize = new ResizeObserver(update)
    resize.observe(reader)
    if (article) resize.observe(article)
    update()
    return () => {
      reader.removeEventListener("scroll", update)
      window.removeEventListener("hashchange", restoreFragment)
      resize.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [markdownContent, ready, articleRef, scrollRef, scrollToFragment])

  return { headingTree, activeId, progress, followFragment, onArticleClick }
}

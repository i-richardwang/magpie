import { useEffect, useRef, useState } from 'react'

// A dialog's or a sheet's body scrolls by itself, in the browser's own way, between a header
// and a foot that stay. What it needs to know of its scrolling is measured here.

/** How far, in pixels, the body is scrolled from an end before that end counts as having more past it. */
const EDGE_SLACK = 8

/**
 * Whether a box scrolls, and which of its ends have content past them, measured as it scrolls,
 * as it or the window changes size, and as what it holds grows or shrinks (the inner box,
 * watched beside it). It changes only when one of them does, so scrolling between the ends
 * sets nothing. While it scrolls, the box is given to the keyboard (`tabIndex`), so a reader
 * with no pointer can scroll it with the arrow keys, and is passed by while it does not.
 */
export function useScrollEdges() {
  const box = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ scrolls: false, top: false, bottom: false })
  useEffect(() => {
    const node = box.current
    if (!node || !inner.current) return
    const measure = () => {
      const scrolls = node.scrollHeight > node.clientHeight
      const top = scrolls && node.scrollTop > EDGE_SLACK
      const bottom = scrolls && node.scrollTop + node.clientHeight < node.scrollHeight - EDGE_SLACK
      setEdges((now) =>
        now.scrolls === scrolls && now.top === top && now.bottom === bottom ? now : { scrolls, top, bottom },
      )
    }
    measure()
    node.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    observer.observe(inner.current)
    return () => {
      node.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      observer.disconnect()
    }
  }, [])
  return { box, inner, edges, tabIndex: edges.scrolls ? 0 : undefined }
}

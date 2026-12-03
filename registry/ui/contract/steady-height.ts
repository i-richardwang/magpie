import { useCallback, useLayoutEffect, useRef } from 'react'

// A switch that swaps what a part of the page shows, such as a section's table for another
// view of its rows, or a table's page for a shorter one, can leave the page shorter than it
// was. Scrolled down to it, the viewer would then be pulled up the page: the scroller cannot
// stay where it was past its new end. So the part is held at least as tall as it was when the
// switch was made, and the space it keeps is let go once it is out of view below the
// scroller's edge, where giving it back moves nothing in sight.

/** Where the nearest ancestor that scrolls down ends in the viewport, or the viewport's own end when it is the page that scrolls. */
function scrollerEdge(element: HTMLElement): number {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    const { overflowY } = getComputedStyle(parent)
    if (overflowY === 'auto' || overflowY === 'scroll') return parent.getBoundingClientRect().bottom
  }
  return window.innerHeight
}

/** Where what an element holds ends, in the viewport, whatever height it is held at. */
function contentBottom(element: HTMLElement): number {
  const last = element.lastElementChild
  return last ? last.getBoundingClientRect().bottom : element.getBoundingClientRect().top
}

/**
 * Holds the element the returned ref is put on at least as tall as it was each time `view`
 * changes, until the space that keeps is out of view. `view` is what the element shows: the
 * switch's value, or a table's page. The ref watches whichever element it is put on, from when
 * it is there, so a part drawn only once it has something to show (a table's rows) is held all
 * the same.
 */
export function useSteadyHeight<T extends HTMLElement>(view: unknown) {
  const element = useRef<T | null>(null)
  /** How tall the element was last laid out: `null` until it is, once it is put there. */
  const height = useRef<number | null>(null)

  // Before a change is painted, `height` is still what the element was. An element put there
  // since it was last laid out was nothing as tall before, so there is no height to hold.
  // biome-ignore lint/correctness/useExhaustiveDependencies: it acts on each change of `view`, which it holds the height across
  useLayoutEffect(() => {
    const held = element.current
    if (!held || height.current === null) return
    held.style.minHeight = `${height.current}px`
    release(held)
  }, [view])

  // `height` is kept current as the element grows or shrinks, as when a new range's report comes.
  return useCallback((held: T | null) => {
    element.current = held
    if (!held) return
    height.current = null
    const observer = new ResizeObserver(() => {
      height.current = held.offsetHeight
    })
    observer.observe(held)
    const onScroll = () => release(held)
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      element.current = null
      observer.disconnect()
      document.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [])
}

/** Lets go of the space an element is held at once it is all below the scroller's edge. */
function release(element: HTMLElement) {
  if (!element.style.minHeight) return
  if (contentBottom(element) >= scrollerEdge(element)) element.style.minHeight = ''
}

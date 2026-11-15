import { useEffect, useLayoutEffect, useRef } from 'react'

// A switch that swaps what a part of the page shows, such as a section's table by model, by
// period or by device, or a table's page for a shorter one, can leave the page shorter than it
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
 * switch's value, or a table's page.
 */
export function useSteadyHeight<T extends HTMLElement>(view: unknown) {
  const ref = useRef<T>(null)
  const shown = useRef(view)
  const height = useRef(0)

  // Before the switch is painted: `height` is still what the element was.
  useLayoutEffect(() => {
    const element = ref.current
    if (!element || Object.is(shown.current, view)) return
    shown.current = view
    element.style.minHeight = `${height.current}px`
    release(element)
  }, [view])

  // `height` is kept current as the element grows or shrinks, as when a new range's report comes.
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      height.current = element.offsetHeight
    })
    observer.observe(element)
    const onScroll = () => release(element)
    document.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      observer.disconnect()
      document.removeEventListener('scroll', onScroll, { capture: true })
    }
  }, [])

  return ref
}

/** Lets go of the space an element is held at once it is all below the scroller's edge. */
function release(element: HTMLElement) {
  if (!element.style.minHeight) return
  if (contentBottom(element) >= scrollerEdge(element)) element.style.minHeight = ''
}

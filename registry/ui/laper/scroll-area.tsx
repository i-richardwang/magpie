import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import { useId } from 'react'

import type { ScrollAreaProps as ContractProps } from '../contract/scroll-area'

// Where content scrolls inside the page: the panel under a page's header, a dialog's body, a
// list in a card, a table wider than its card. Its scrollbar is Laper's (OverlayScrollbars,
// auto-hiding on leave): laid over the content rather than beside it, a 6px thumb in a 10px
// lane, shown as soon as the pointer is over the area or it scrolls, and faded out 800ms
// after the pointer has left or the scrolling has stopped. The viewport is positioned, so
// whatever inside is absolutely placed without a positioned ancestor of its own (an sr-only
// label) is held in it rather than reaching out and making the window scroll. While there is
// more to scroll to, the keyboard reaches the viewport, and its ring is drawn inside it, where
// the edge of what holds it cannot cut it off.

/**
 * The lane: 10px across, the thumb 2px in from its edges. It comes in at once and goes 800ms
 * after it is last wanted. Scrolling is held to have stopped 500ms after the last scroll, so
 * where there is no pointer to leave, only a finger, it waits the 300ms that make up the rest.
 */
const SCROLLBAR =
  'flex p-0.5 opacity-0 transition-opacity duration-(--duration-fast) ease-standard [--hide-after:800ms] delay-(--hide-after) pointer-coarse:[--hide-after:300ms] data-hovering:opacity-100 data-hovering:delay-0 data-scrolling:opacity-100 data-scrolling:delay-0 data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5'
/**
 * The thumb: a faint pill of the secondary ink, a step deeper under the pointer and again while
 * dragged. It can be taken anywhere across the lane and 4px into the content beside it.
 */
const THUMB =
  "relative rounded-full bg-thumb transition-colors duration-(--duration-fast) ease-standard hover:bg-thumb-hover active:bg-thumb-active before:absolute before:content-['']"
const THUMB_REACH = {
  y: 'w-full before:inset-y-0 before:-right-0.5 before:-left-1.5',
  x: 'h-full before:inset-x-0 before:-top-1.5 before:-bottom-0.5',
}

// An app's router may keep the place of whatever scrolls. A scroller it has no name for it
// knows by where it lies in the document, and one lying there on the next page is taken for
// the same one and opens where the last was left. So a scroller in such an app is named, where
// it asks to be (`scrollRestoration`): the page's own as the page, which the router starts
// every new page at the top of and returns to its place in on the way back, and any other for
// itself alone, so it opens where its content starts. Asked nothing, it writes nothing a
// router reads, and works the same with no router at all.
const PAGE_SCROLL_ID = 'page'

/** The page's own scroller, as the router finds it. */
export const PAGE_SCROLLER = `[data-scroll-restoration-id="${PAGE_SCROLL_ID}"]`

/** The contract's ScrollArea, which Laper's also scrolls across, and names for the router where asked. */
export type ScrollAreaProps = ContractProps & {
  /** Which way it scrolls: down, as a page or a list does, or across, as a wide table does. */
  axis?: 'y' | 'x'
  /**
   * The name the app's router keeps its place by: the page's own scroller (`page`,
   * PAGE_SCROLLER), or one of its own (`own`). Unless given, it has none.
   */
  scrollRestoration?: 'page' | 'own'
}

export function ScrollArea(props: ScrollAreaProps) {
  const { axis = 'y', fade = false, className = '', scrollRestoration, children } = props
  const vertical = axis === 'y'
  const own = useId()
  const restorationId = { page: PAGE_SCROLL_ID, own }
  return (
    // Down, the viewport fills what the root is given, so a root sized by flex (flex-1 min-h-0) bounds it.
    <BaseScrollArea.Root className={`${vertical ? 'flex min-h-0 flex-col' : 'min-w-0'} ${className}`}>
      <BaseScrollArea.Viewport
        data-scroll-restoration-id={scrollRestoration && restorationId[scrollRestoration]}
        className={`relative focus-visible:-outline-offset-2 ${vertical ? 'min-h-0 flex-1 overscroll-contain' : 'w-full'} ${fade ? 'scroll-fade' : ''}`}
      >
        {children}
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation={vertical ? 'vertical' : 'horizontal'} className={SCROLLBAR}>
        <BaseScrollArea.Thumb className={`${THUMB} ${THUMB_REACH[axis]}`} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}

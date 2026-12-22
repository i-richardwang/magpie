import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'

import type { ScrollAreaProps } from '../contract/scroll-area'
import { useScrollViewport } from '../contract/scroll-area'

// Where content scrolls inside the page: the panel under a page's header, a dialog's body, a
// list in a card, a table wider than its card. Its scrollbar is Laper's (OverlayScrollbars,
// auto-hiding on leave): laid over the content rather than beside it, a 6px thumb in a 10px
// lane, shown as soon as the pointer is over the area or it scrolls, and faded out 800ms
// after the pointer has left or the scrolling has stopped. The viewport is positioned, so
// whatever inside is absolutely placed without a positioned ancestor of its own (an sr-only
// label) is held in it rather than reaching out and making the window scroll. Its content is
// Base UI's, whose size is watched, so as what it holds grows past the viewport or shrinks back
// within it, the keyboard reaches the viewport or passes it over, and the thumb and the fade
// follow. While there is more to scroll to, the keyboard reaches the viewport, and its ring is
// drawn inside it, where the edge of what holds it cannot cut it off. Scrolling across, the area
// casts a shade over what it holds from a side with more past it (scroll-shade-x), whatever it
// is given, its words falling where they may; down, it fades so where it is given `fade`
// (scroll-fade). What the keyboard brings into view inside it is brought clear of its edges by
// as far as a ring or a glow reaches, and of a footer pinned over its foot (scroll-room), or of
// its shade or its fade, whole even where it was partly in sight already. The ring, the viewport
// and its content take the area's corners, so where what places the area rounds it, what the
// area holds may take them in turn (a table's last row).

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
  vertical: 'w-full before:inset-y-0 before:-right-0.5 before:-left-1.5',
  horizontal: 'h-full before:inset-x-0 before:-top-1.5 before:-bottom-0.5',
}
/**
 * The content. Down, it is at least as tall as the viewport, so what it holds can fill the area
 * (a page's body, its form reaching the foot), and it is let narrow below its widest line rather
 * than taking Base UI's `fit-content`: something wide that cannot break would otherwise widen
 * the area past what holds it. Across, it keeps `fit-content`, the width it scrolls through.
 */
const CONTENT = {
  vertical: { className: 'grow rounded-[inherit]', style: { minWidth: 0 } },
  horizontal: { className: 'rounded-[inherit]' },
}

/**
 * The viewport's ring, while it has the keyboard's focus: drawn over it from the root, 2px
 * inside its edge, where the fade on what the viewport holds cannot fade it with that, and over
 * the shade cast across it.
 */
const VIEWPORT_RING =
  'relative after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:[corner-shape:inherit] has-[>:focus-visible]:after:outline-2 has-[>:focus-visible]:after:-outline-offset-2 has-[>:focus-visible]:after:outline-ring'

/** The contract's ScrollArea. */
export function ScrollArea(props: ScrollAreaProps) {
  const { orientation = 'vertical', fade = false, className = '', children } = props
  const vertical = orientation === 'vertical'
  const viewportClass = vertical ? (fade ? 'scroll-fade' : 'scroll-room') : 'scroll-shade-x-scroller'
  const viewport = useScrollViewport(props)
  return (
    // Down, the viewport fills what the root is given, so a root sized by flex (flex-1 min-h-0) bounds it.
    <BaseScrollArea.Root
      className={`${VIEWPORT_RING} ${vertical ? 'flex own:min-h-0 flex-col' : 'own:min-w-0 scroll-shade-x'} ${className}`}
    >
      <BaseScrollArea.Viewport
        {...viewport}
        className={`relative rounded-[inherit] focus-visible:outline-none ${vertical ? 'flex min-h-0 flex-1 flex-col overscroll-contain' : 'w-full'} ${viewportClass}`}
      >
        <BaseScrollArea.Content {...CONTENT[orientation]}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation={orientation} className={SCROLLBAR}>
        <BaseScrollArea.Thumb className={`${THUMB} ${THUMB_REACH[orientation]}`} />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}

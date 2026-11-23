import type { SheetProps } from '../contract/sheet'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

// Sheets, drawn by styles/wren/components/sheet.css: a full-height panel on the page's surface
// along one edge of the screen, lined where it meets the page, over a veil that darkens it. It
// slides in from its edge, follows a finger or a pointer that drags it back, and leaves faster
// than it came. It holds a panel's header, over a hairline, body and foot (overlay.tsx).

/** A modal panel at the screen's `side`, which a swipe towards that edge asks to close. */
export function Sheet(props: SheetProps) {
  const { side = 'right', ...rest } = props
  return <EdgePanel {...rest} edge={side} className="wren-sheet" />
}

/** What a sheet shows, a panel's body: it takes the height the panel has left, and scrolls inside it. */
export const SheetBody = OverlayBody

/** The sheet's foot, a panel's, over a hairline: the caller's buttons, at its end. */
export const SheetFooter = OverlayFooter

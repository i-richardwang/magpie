import type { DrawerProps } from '../contract/drawer'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

// Drawers, drawn by styles/wren/components/drawer.css: a panel on the page's surface along the
// bottom edge of the screen, as wide as the screen, lined where it meets the page, over a veil
// that darkens it. It rises from the edge as tall as what it holds, follows a finger or a
// pointer that drags it down, and leaves faster than it came. It holds a panel's header, over a
// hairline, body and foot (overlay.tsx).

/** A modal panel at the bottom of the screen, which a swipe down asks to close. */
export function Drawer(props: DrawerProps) {
  return <EdgePanel {...props} edge="down" className="wren-drawer" />
}

/** What a drawer shows, a panel's body: it takes the height the panel has, and scrolls inside it once the panel can rise no higher. */
export const DrawerBody = OverlayBody

/** The drawer's foot, a panel's, over a hairline: the caller's buttons, at its end. */
export const DrawerFooter = OverlayFooter

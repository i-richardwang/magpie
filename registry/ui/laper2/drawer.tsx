import type { DrawerProps } from '../contract/drawer'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

// Drawers, drawn by styles/laper2/components/drawer.css: a dialog's card (overlay.tsx) risen
// from below the window as Laper's modals rise under `slideUp`, standing 24px over its bottom
// edge and in from its sides, as a sheet stands off its side.

/** A modal card at the bottom of the window, which a swipe down asks to close. */
export function Drawer(props: DrawerProps) {
  return <EdgePanel {...props} edge="down" className="laper2-drawer" />
}

/** What a drawer shows, the card's body: it scrolls once the card has risen as high as it goes. */
export const DrawerBody = OverlayBody

/** The drawer's foot, the card's, under its seam: the caller's buttons, at its end. */
export const DrawerFooter = OverlayFooter

import type { DrawerProps } from '../contract/drawer'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

// Drawers, drawn by styles/cromma/components/drawer.css: a dialog's card (overlay.tsx) slid up
// from below the window.

/** A modal card at the bottom of the window, which a swipe down asks to close. */
export function Drawer(props: DrawerProps) {
  return <EdgePanel {...props} edge="down" className="cromma-drawer" />
}

/** What a drawer shows, the card's body: it scrolls once the card has risen as high as it goes. */
export const DrawerBody = OverlayBody

/** The drawer's foot, the card's: the caller's buttons, at its end. */
export const DrawerFooter = OverlayFooter

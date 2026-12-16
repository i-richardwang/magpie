import type { SheetProps } from '../contract/sheet'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

// Sheets, drawn by styles/laper2/components/sheet.css: Laper's edit drawer, a dialog's card
// (overlay.tsx) the window's height less 56px over it and 24px under it, 24px in from its side,
// over the veil blurred. It slides in from its side as it fades in, and back as it goes.

/** A modal card at the window's `side`, which a swipe towards that edge asks to close. */
export function Sheet(props: SheetProps) {
  const { side = 'right', ...rest } = props
  return <EdgePanel {...rest} edge={side} className="laper2-sheet" backdrop="laper2-sheet-backdrop" />
}

/** What a sheet shows, the card's body: it takes the height the card has left, and scrolls inside it. */
export const SheetBody = OverlayBody

/** The sheet's foot, the card's, under its seam: the caller's buttons, at its end. */
export const SheetFooter = OverlayFooter

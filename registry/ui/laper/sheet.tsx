import type { SheetProps, SheetSide } from '../contract/sheet'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

/**
 * Where the panel stands, the edit-mode sheet's: 56px from the top, under where the app's
 * header ends, and 24px from the bottom and from its side, 540px wide, less on a phone. It
 * slides its own width in from its edge and follows a drag by `--drawer-swipe-movement-x`.
 */
const SHEET_PLACE = 'top-14 bottom-6 w-[calc(100%-3rem)] max-w-135 translate-x-[var(--drawer-swipe-movement-x,0px)]'

const SIDES: Record<SheetSide, string> = {
  right: 'right-6 starting:translate-x-full data-ending-style:translate-x-full',
  left: 'left-6 starting:-translate-x-full data-ending-style:-translate-x-full',
}

/**
 * A panel slid in over the page from its `side`, holding a detail or a short task: the
 * edit-mode sheet a project's cast is edited in (EdgePanel), which holds a dialog's card,
 * so it has a dialog's title, its round close button in the corner, a body that scrolls under
 * the title (SheetBody), and a foot that stays in view (SheetFooter). It is swiped away
 * towards its edge.
 */
export function Sheet(props: SheetProps) {
  const { side = 'right', ...rest } = props
  return <EdgePanel {...rest} edge={side} className={`${SHEET_PLACE} ${SIDES[side]}`} />
}

/** What a sheet holds, under its title: the card's body (OverlayBody), laid out by the sheet's width. */
export const SheetBody = OverlayBody

/** A sheet's foot, its card's own (OverlayFooter). */
export const SheetFooter = OverlayFooter

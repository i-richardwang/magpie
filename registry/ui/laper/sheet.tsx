import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import { dismissibleParts } from '../contract/overlay'
import type { SheetProps, SheetSide } from '../contract/sheet'
import { OverlayBody, OverlayFooter, OverlayHeader, PANEL_SCRIM } from './overlay'

/**
 * The panel, the edit-mode sheet's: a dialog's card (the page's surface, its faint edge, 24px
 * corners, its shadow) standing 56px from the top, under where the app's header ends, and 24px
 * from the bottom and from its side, 540px wide, less on a phone. It slides its own width in
 * from its edge over 250ms on the sheet curve, from its first frame (starting:), since owners
 * mount a sheet already open, and fades in as it comes, through the layer's fade as well
 * (veil-sheet); it goes back the same way, quicker after a fast swipe, and follows a drag by
 * `--drawer-swipe-movement-x`. Over it the pointer is the page's own, not the viewport's hand.
 */
const SHEET_PANEL =
  'veil-sheet cursor-auto fixed top-14 bottom-6 z-(--layer-modal) flex w-[calc(100%-3rem)] max-w-135 flex-col overflow-hidden rounded-2xl border border-line-soft bg-page text-body text-ink shadow-sm outline-none translate-x-[var(--drawer-swipe-movement-x,0px)] transition-[translate,opacity] duration-(--duration-drawer) ease-drawer data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*var(--duration-drawer))] data-swiping:duration-0'

const SIDES: Record<SheetSide, string> = {
  right: 'right-6 starting:translate-x-full data-ending-style:translate-x-full',
  left: 'left-6 starting:-translate-x-full data-ending-style:-translate-x-full',
}

/**
 * A panel slid in over the page from its `side`, holding a detail or a short task: the
 * edit-mode sheet a project's cast is edited in, which holds a dialog's card, so it has a
 * dialog's title, its round close button in the corner, a body that scrolls under the title
 * (SheetBody), and a foot that stays in view (SheetFooter). Escape, the close button, a press
 * on the scrim and a swipe towards its edge ask to close through onOpenChange, unless it is
 * busy, when a swipe lets the panel spring back; a press on the scrim does not under
 * `disablePointerDismissal`, as a dialog with drafts stays open (D11). onClosed follows once it
 * has slid out, for the owner to unmount it.
 */
export function Sheet(props: SheetProps) {
  const { title, description, side = 'right', busy = false, children } = props
  const { root, outside } = dismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection={side}>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={PANEL_SCRIM} />
        {/* The press outside lands on the viewport: Laper's wrapper shows the hand there where it closes. */}
        <BaseDrawer.Viewport
          {...outside}
          className={`fixed inset-0 z-(--layer-modal) ${root.disablePointerDismissal ? '' : 'cursor-pointer'}`}
        >
          <BaseDrawer.Popup className={`${SHEET_PANEL} ${SIDES[side]}`}>
            <OverlayHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/** What a sheet holds, under its title: the card's body (OverlayBody), laid out by the sheet's width. */
export const SheetBody = OverlayBody

/** A sheet's foot, its card's own (OverlayFooter). */
export const SheetFooter = OverlayFooter

import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import type { DrawerProps } from '../contract/drawer'
import { dismissibleParts } from '../contract/overlay'
import { OverlayBody, OverlayFooter, OverlayHeader, PANEL_SCRIM } from './overlay'

/**
 * The panel: a sheet's card (the page's surface, its faint edge, 24px corners, its shadow) set
 * on the bottom edge of the screen, its top corners round and its foot flush with the edge, so
 * it has no edge there. It spans a phone's screen and stands at a sheet's width, 540px, in the
 * middle of a wider one, and is as tall as what it holds up to 56px from the top, where a
 * sheet starts, under where the app's header ends. Its foot is kept clear of a phone's home
 * bar, and runs 3rem on past the screen's edge, so a drag upwards, which lifts it a little
 * against a growing pull, never shows a gap under it. It rises its own height over 250ms on
 * the drawer curve, from its first frame (starting:), since owners mount a drawer already
 * open, and fades in as it comes, through the layer's fade as well (veil-sheet); it goes back
 * down the same way, quicker after a fast swipe, and follows a swipe by
 * `--drawer-swipe-movement-y`. Over it the pointer is the page's own, not the viewport's hand.
 */
const DRAWER_PANEL =
  'veil-sheet cursor-auto fixed inset-x-0 -bottom-12 z-(--layer-modal) mx-auto flex max-h-[calc(100dvh-3.5rem+3rem)] w-full max-w-135 flex-col overflow-hidden rounded-t-2xl border border-b-0 border-line-soft bg-page pb-[calc(env(safe-area-inset-bottom)+3rem)] text-body text-ink shadow-sm outline-none translate-y-[var(--drawer-swipe-movement-y,0px)] transition-[translate,opacity] duration-(--duration-drawer) ease-drawer starting:translate-y-[calc(100%-3rem)] data-ending-style:translate-y-[calc(100%-3rem)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*var(--duration-drawer))] data-swiping:duration-0'

/**
 * A panel risen from the bottom of the screen, holding a detail or a short task: a sheet's
 * card, with a dialog's title, its round close button in the corner, a body that scrolls under
 * the title (DrawerBody), and a foot that stays in view (DrawerFooter). Escape, the close
 * button, a press on the scrim and a swipe down ask to close through onOpenChange, unless it
 * is busy, when a swipe lets the panel spring back; a press on the scrim does not under
 * `disablePointerDismissal`, as a dialog with drafts stays open (D11). The header stays
 * outside Base UI's Content, so a drag that starts on it moves the panel, while text in the
 * body can still be selected. onClosed follows once it has gone down, for the owner to
 * unmount it.
 */
export function Drawer(props: DrawerProps) {
  const { title, description, busy = false, children } = props
  const { root, outside } = dismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection="down">
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={PANEL_SCRIM} />
        {/* The press outside lands on the viewport: Laper's wrapper shows the hand there where it closes. */}
        <BaseDrawer.Viewport
          {...outside}
          className={`fixed inset-0 z-(--layer-modal) ${root.disablePointerDismissal ? '' : 'cursor-pointer'}`}
        >
          <BaseDrawer.Popup className={DRAWER_PANEL}>
            <OverlayHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/** What a drawer holds, under its title: the card's body (OverlayBody), scrolling once the drawer has risen as high as it goes. */
export const DrawerBody = OverlayBody

/** A drawer's foot, its card's own (OverlayFooter). */
export const DrawerFooter = OverlayFooter

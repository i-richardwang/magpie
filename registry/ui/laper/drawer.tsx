import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import type { DrawerBodyProps, DrawerFooterProps, DrawerProps } from '../contract/drawer'
import { CloseButton } from './close-button'
import { ScrollArea } from './scroll-area'

/**
 * The scrim behind a drawer, a sheet's: a dialog's veil of the page's own colour, fixed to
 * the window as a dialog's is, blurred by 4px. It fades over 200ms on the drawer curve, arriving through the layer's own fade
 * (veil-sheet-scrim), thins as the panel is swiped down, and follows a swipe at once.
 */
const DRAWER_SCRIM =
  'veil-sheet-scrim fixed inset-0 z-(--layer-modal) bg-scrim backdrop-blur-xs opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-(--duration-quick) ease-drawer data-ending-style:opacity-0 data-swiping:duration-0'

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
 * `--drawer-swipe-movement-y`.
 */
const DRAWER_PANEL =
  'veil-sheet fixed inset-x-0 -bottom-12 z-(--layer-modal) mx-auto flex max-h-[calc(100dvh-3.5rem+3rem)] w-full max-w-135 flex-col overflow-hidden rounded-t-2xl border border-b-0 border-line-soft bg-page pb-[calc(env(safe-area-inset-bottom)+3rem)] text-body text-ink shadow-sm outline-none translate-y-[var(--drawer-swipe-movement-y,0px)] transition-[translate,opacity] duration-(--duration-drawer) ease-drawer starting:translate-y-[calc(100%-3rem)] data-ending-style:translate-y-[calc(100%-3rem)] data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*var(--duration-drawer))] data-swiping:duration-0'

/** Keeps focus in the drawer when the scrim is pressed, rather than letting it fall to the page. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

/**
 * A panel risen from the bottom of the screen, holding a detail or a short task: a sheet's
 * card, with a dialog's title, its round close button in the corner, a body that scrolls under
 * the title (DrawerBody), and a foot that stays in view (DrawerFooter). Escape, the close
 * button, a press on the scrim and a swipe down ask to close through onOpenChange, unless it
 * is busy, when a swipe lets the panel spring back; a press on the scrim does not under
 * `disablePointerDismissal`, as a dialog with drafts stays open (D11). The header stays
 * outside Base UI's Content, so a drag that starts on it moves the panel, while text in the
 * body can still be selected. onClosed follows once it has gone down, for
 * the owner to unmount it.
 */
export function Drawer(props: DrawerProps) {
  const {
    open,
    onOpenChange,
    onClosed,
    title,
    description,
    busy = false,
    disablePointerDismissal = false,
    children,
  } = props
  const keepsOpen = busy || disablePointerDismissal
  return (
    <BaseDrawer.Root
      open={open}
      swipeDirection="down"
      disablePointerDismissal={keepsOpen}
      onOpenChange={(next, details) => {
        if (busy) details.cancel()
        else onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) onClosed?.()
      }}
    >
      <BaseDrawer.Portal>
        {/* Laper's wrapper shows the hand over the scrim where a press closes. */}
        <BaseDrawer.Backdrop
          className={`${DRAWER_SCRIM} ${keepsOpen ? '' : 'cursor-pointer'}`}
          onMouseDown={keepFocus}
        />
        <BaseDrawer.Viewport className="fixed inset-0 z-(--layer-modal)">
          <BaseDrawer.Popup className={DRAWER_PANEL}>
            {/* Clear of the close button, which sits in the corner over it. */}
            <header className="shrink-0 px-6 pt-6 pr-16">
              <BaseDrawer.Title className="text-headline">{title}</BaseDrawer.Title>
              {description && (
                <BaseDrawer.Description className="mt-2 text-caption text-ink-2">{description}</BaseDrawer.Description>
              )}
            </header>
            <BaseDrawer.Close
              disabled={busy}
              render={<CloseButton className="absolute top-4 right-4 z-(--layer-raised)" />}
            />
            <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/**
 * What a drawer holds, under its title, scrolling once the drawer has risen as high as it goes,
 * as a dialog's body does: a container, so what it holds lays itself out by the drawer's width.
 */
export function DrawerBody({ children }: DrawerBodyProps) {
  return (
    <ScrollArea className="flex-1">
      <div className="@container flex flex-col gap-4 p-6">{children}</div>
    </ScrollArea>
  )
}

/**
 * A drawer's foot, its card's own: under a hairline, kept in view under the body, 16px over its
 * buttons and 24px under them and to each side, the buttons at its end a little apart.
 */
export function DrawerFooter({ children }: DrawerFooterProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line px-6 pt-4 pb-6">
      {children}
    </div>
  )
}

import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import type { SheetBodyProps, SheetFooterProps, SheetProps, SheetSide } from '../contract/sheet'
import { CloseButton } from './close-button'
import { ScrollArea } from './scroll-area'

/**
 * The scrim behind a sheet, the edit-mode sheet's (its modal layer, `mode: "edit"`): a
 * dialog's veil of the page's own colour, fixed to the window as a dialog's is, blurred by
 * 4px. It fades over 200ms on the
 * sheet curve, arriving through the layer's own fade (veil-sheet-scrim), thins as the panel is
 * dragged back, and follows a drag at once.
 */
const SHEET_SCRIM =
  'veil-sheet-scrim fixed inset-0 z-(--layer-modal) bg-scrim backdrop-blur-xs opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-(--duration-quick) ease-drawer data-ending-style:opacity-0 data-swiping:duration-0'

/**
 * The panel, the edit-mode sheet's: a dialog's card (the page's surface, its faint edge, 24px
 * corners, its shadow) standing 56px from the top, under where the app's header ends, and 24px
 * from the bottom and from its side, 540px wide, less on a phone. It slides its own width in
 * from its edge over 250ms on the sheet curve, from its first frame (starting:), since owners
 * mount a sheet already open, and fades in as it comes, through the layer's fade as well
 * (veil-sheet); it goes back the same way, quicker after a fast swipe, and follows a drag by
 * `--drawer-swipe-movement-x`.
 */
const SHEET_PANEL =
  'veil-sheet fixed top-14 bottom-6 z-(--layer-modal) flex w-[calc(100%-3rem)] max-w-135 flex-col overflow-hidden rounded-2xl border border-line-soft bg-page text-body text-ink shadow-sm outline-none translate-x-[var(--drawer-swipe-movement-x,0px)] transition-[translate,opacity] duration-(--duration-drawer) ease-drawer data-ending-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*var(--duration-drawer))] data-swiping:duration-0'

const SIDES: Record<SheetSide, string> = {
  right: 'right-6 starting:translate-x-full data-ending-style:translate-x-full',
  left: 'left-6 starting:-translate-x-full data-ending-style:-translate-x-full',
}

/** Keeps focus in the sheet when the scrim is pressed, rather than letting it fall to the page. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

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
  const {
    open,
    onOpenChange,
    onClosed,
    title,
    description,
    side = 'right',
    busy = false,
    disablePointerDismissal = false,
    children,
  } = props
  const keepsOpen = busy || disablePointerDismissal
  return (
    <BaseDrawer.Root
      open={open}
      swipeDirection={side}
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
          className={`${SHEET_SCRIM} ${keepsOpen ? '' : 'cursor-pointer'}`}
          onMouseDown={keepFocus}
        />
        <BaseDrawer.Viewport className="fixed inset-0 z-(--layer-modal)">
          <BaseDrawer.Popup className={`${SHEET_PANEL} ${SIDES[side]}`}>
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
 * What a sheet holds, under its title, scrolling when it outgrows the screen, as a dialog's
 * body does: a container, so what it holds lays itself out by the sheet's width.
 */
export function SheetBody({ children }: SheetBodyProps) {
  return (
    <ScrollArea className="flex-1">
      <div className="@container flex flex-col gap-4 p-6">{children}</div>
    </ScrollArea>
  )
}

/**
 * A sheet's foot, its card's own: under a hairline, kept in view under the body, 16px over its
 * buttons and 24px under them and to each side, the buttons at its end a little apart.
 */
export function SheetFooter({ children }: SheetFooterProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line px-6 pt-4 pb-6">
      {children}
    </div>
  )
}

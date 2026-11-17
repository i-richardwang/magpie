import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import type { DrawerBodyProps, DrawerFooterProps, DrawerProps, DrawerSide } from '../contract/drawer'
import { CloseButton } from './close-button'
import { ScrollArea } from './scroll-area'

/**
 * The scrim behind a drawer: a dialog's, absolute against <body> as a dialog's is, so on iOS
 * Safari it reaches under the browser's own bars. It fades on the curve a scrim takes, over
 * the time the panel slides, thins as the panel is dragged back, and follows a drag at once.
 */
const DRAWER_SCRIM =
  'absolute inset-0 z-(--layer-modal) bg-scrim opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-(--duration-drawer) ease-appear starting:opacity-0 data-ending-style:opacity-0 data-swiping:duration-0'

/**
 * The panel, a dialog's card along one edge: the page's surface, its faint line on the edge
 * facing the page, the corners on that side rounded as a dialog's are. It slides in from its
 * edge from its first frame (starting:), since owners mount a drawer already open, follows a
 * drag by `--drawer-swipe-movement-x`, and slides back out quicker after a fast swipe.
 */
const DRAWER_PANEL =
  'fixed inset-y-0 z-(--layer-modal) flex w-[calc(100%-2rem)] max-w-105 flex-col overflow-hidden bg-page text-body text-ink shadow-sm outline-none translate-x-[var(--drawer-swipe-movement-x,0px)] transition-[translate] duration-(--duration-drawer) ease-drawer data-ending-style:duration-[calc(var(--drawer-swipe-strength,1)*var(--duration-drawer))] data-swiping:duration-0'

const SIDES: Record<DrawerSide, string> = {
  right: 'right-0 rounded-l-2xl border-l border-line-soft starting:translate-x-full data-ending-style:translate-x-full',
  left: 'left-0 rounded-r-2xl border-r border-line-soft starting:-translate-x-full data-ending-style:-translate-x-full',
}

/** Keeps focus in the drawer when the scrim is pressed, rather than letting it fall to the page. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

/**
 * A panel slid in over the page from its `side`, holding a detail or a short task: a dialog's
 * sibling, with its title type, its round close button in the corner, a body that scrolls
 * under the title (DrawerBody), and a foot that stays in view (DrawerFooter). Escape, the
 * close button, a press on the scrim and a swipe towards its edge ask to close through
 * onOpenChange; onClosed follows once it has slid out, for the owner to unmount it.
 */
export function Drawer(props: DrawerProps) {
  const { open, onOpenChange, onClosed, title, description, side = 'right', children } = props
  return (
    <BaseDrawer.Root
      open={open}
      swipeDirection={side}
      onOpenChange={(next) => onOpenChange(next)}
      onOpenChangeComplete={(next) => {
        if (!next) onClosed?.()
      }}
    >
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={`${DRAWER_SCRIM} cursor-pointer`} onMouseDown={keepFocus} />
        <BaseDrawer.Viewport className="fixed inset-0 z-(--layer-modal)">
          <BaseDrawer.Popup className={`${DRAWER_PANEL} ${SIDES[side]}`}>
            {/* Clear of the close button, which sits in the corner over it. */}
            <header className="shrink-0 px-6 pt-6 pr-16">
              <BaseDrawer.Title className="text-headline">{title}</BaseDrawer.Title>
              {description && (
                <BaseDrawer.Description className="mt-2 text-caption text-ink-2">{description}</BaseDrawer.Description>
              )}
            </header>
            <BaseDrawer.Close render={<CloseButton className="absolute top-4 right-4 z-(--layer-raised)" />} />
            <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/**
 * What a drawer holds, under its title, scrolling when it outgrows the screen, as a dialog's
 * body does: a container, so what it holds lays itself out by the drawer's width.
 */
export function DrawerBody({ children }: DrawerBodyProps) {
  return (
    <ScrollArea className="flex-1">
      <div className="@container flex flex-col gap-4 p-6">{children}</div>
    </ScrollArea>
  )
}

/** A drawer's foot, as a dialog's: under a hairline, kept in view under the body, its buttons from the start a little apart. */
export function DrawerFooter({ children }: DrawerFooterProps) {
  return <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-line px-6 py-4">{children}</div>
}

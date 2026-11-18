import type { OverlayBodyProps, OverlayFooterProps } from '../contract/overlay'
import { CloseButton } from './close-button'
import { ScrollArea } from './scroll-area'

// What Laper's overlays are drawn with, a dialog's card and the edit-mode sheet's alike
// (dialog.tsx, sheet.tsx, drawer.tsx): the title and the line under it, the header with its
// round close button, the body that scrolls under it, the foot, and the blurred scrim behind a
// panel slid over the page.

/** A card's title, as Laper's standalone dialogs title theirs: 20px, regular; and the line under it. */
export const OVERLAY_TITLE = 'text-headline'
export const OVERLAY_DESCRIPTION = 'mt-2 text-caption text-ink-2'

/**
 * The scrim behind a sheet and a drawer, the edit-mode sheet's (its modal layer, `mode:
 * "edit"`): a dialog's veil of the page's own colour, fixed to the window as a dialog's is,
 * blurred by 4px. It fades over 200ms on the drawer curve, arriving through the layer's own
 * fade (veil-sheet-scrim), thins as the panel is swiped back, and follows a swipe at once.
 */
export const PANEL_SCRIM =
  'veil-sheet-scrim fixed inset-0 z-(--layer-modal) bg-scrim backdrop-blur-xs opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-(--duration-quick) ease-drawer data-ending-style:opacity-0 data-swiping:duration-0'

/** The title, the description and the close button of the Base UI component the card is in (Dialog's, or Drawer's). */
interface HeaderParts {
  Title: React.ComponentType<{ className?: string | undefined; children?: React.ReactNode | undefined }>
  Description: React.ComponentType<{ className?: string | undefined; children?: React.ReactNode | undefined }>
  Close: React.ComponentType<{ disabled?: boolean | undefined; render?: React.ReactElement | undefined }>
}

/**
 * The card's head: its title and the line under it, clear of the round close button, which
 * sits in the corner over it and does nothing while the card is busy.
 */
export function OverlayHeader(props: {
  parts: HeaderParts
  title: React.ReactNode
  description?: React.ReactNode | undefined
  busy: boolean
}) {
  const { parts, title, description, busy } = props
  return (
    <>
      <header className="shrink-0 px-6 pt-6 pr-16">
        <parts.Title className={OVERLAY_TITLE}>{title}</parts.Title>
        {description && <parts.Description className={OVERLAY_DESCRIPTION}>{description}</parts.Description>}
      </header>
      <parts.Close disabled={busy} render={<CloseButton className="absolute top-4 right-4 z-(--layer-raised)" />} />
    </>
  )
}

/**
 * What a card holds, under its title: Sections, a tray each, scrolling when they outgrow the
 * room it has. It is a container, so what it holds outside a Section lays itself out by the
 * card's width (`@lg` …), as what is in a Section does by its own card's.
 */
export function OverlayBody({ children }: OverlayBodyProps) {
  return (
    <ScrollArea className="flex-1">
      <div className="@container flex flex-col gap-4 p-6">{children}</div>
    </ScrollArea>
  )
}

/**
 * A card's foot (as the edit-mode sheet's, the same card): under a hairline, kept in view
 * under the body, 16px over its buttons and 24px under them and to each side, the buttons at
 * its end a little apart. A form's foot, the one Save at its start, is DialogFormFooter.
 */
export function OverlayFooter({ children }: OverlayFooterProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line px-6 pt-4 pb-6">
      {children}
    </div>
  )
}

import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { clsx } from 'clsx'

import type { OverlayBodyProps, OverlayFooterProps, OverlayHeaderParts, OverlayProps } from '../contract/overlay'
import { useDismissibleParts } from '../contract/overlay'
import { OUTLINE_START, SectionOutline } from '../contract/section'
import { CloseButton } from './close-button'
import { ScrollArea } from './scroll-area'

// What a Dialog, a Sheet and a Drawer hold alike, as Laper's ModalShell holds every one of its
// modals, drawn by styles/laper2/parts/overlay.css: the card of chassis paper, the round close
// key in its corner, the title and the line under it, the body that scrolls, and the foot
// under an etched seam; and the card a Sheet and a Drawer are, on an edge of the screen.

/**
 * The close key in the card's corner, which does nothing while the card is busy, then the
 * title and the line under it. The key comes first, so Tab reaches it first.
 */
export function OverlayHeader(props: {
  parts: OverlayHeaderParts
  title: React.ReactNode
  description?: React.ReactNode | undefined
  busy: boolean
}) {
  const { parts, title, description, busy } = props
  return (
    <>
      <div className="laper2-overlay-close">
        <parts.Close disabled={busy} render={<CloseButton />} />
      </div>
      <div className="laper2-overlay-header">
        <parts.Title className="laper2-overlay-title">{title}</parts.Title>
        {description && <parts.Description className="laper2-overlay-description">{description}</parts.Description>}
      </div>
    </>
  )
}

/**
 * What a card shows: laper2's ScrollArea, which takes the height the card has left and scrolls
 * inside it, reached by the keyboard while it does. The titles of the Sections in it start the
 * outline again, beside the card's own.
 */
export function OverlayBody({ children }: OverlayBodyProps) {
  return (
    <ScrollArea className="laper2-overlay-body">
      <div className="laper2-overlay-body-content">
        <SectionOutline value={OUTLINE_START}>{children}</SectionOutline>
      </div>
    </ScrollArea>
  )
}

/** A card's foot, under the etched seam: the caller's buttons, at its end. */
export function OverlayFooter({ children }: OverlayFooterProps) {
  return (
    <>
      <div aria-hidden="true" className="laper2-overlay-seam" />
      <div className="laper2-overlay-footer">{children}</div>
    </>
  )
}

/**
 * A modal card on an edge of the screen, a Sheet's and a Drawer's, over the veil, its class
 * (`className`) and its veil's (`backdrop`) saying where it stands and how it moves. Escape,
 * the close key, a press outside and a swipe towards its edge each ask to close, unless it is
 * busy, when a swipe lets the card spring back; a press outside does not under
 * `disablePointerDismissal`, and the pointer is the hand round the card only where one would.
 * The header stays outside Base UI's Content, so a drag that starts on it moves the card,
 * while text in the body can still be selected.
 */
export function EdgePanel(
  props: OverlayProps & { edge: 'left' | 'right' | 'down'; className: string; backdrop?: string | undefined },
) {
  const { title, description, busy = false, edge, className, backdrop, children } = props
  const { root, outside, popup } = useDismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection={edge}>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className={clsx('laper2-overlay-backdrop', backdrop)} />
        <BaseDrawer.Viewport
          {...outside}
          className={clsx(
            'laper2-overlay-viewport',
            !root.disablePointerDismissal && 'laper2-overlay-viewport-dismissible',
          )}
        >
          <BaseDrawer.Popup
            {...popup}
            className={clsx('laper2-chassis laper2-overlay-card laper2-overlay-edge', className)}
          >
            <OverlayHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="laper2-overlay-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

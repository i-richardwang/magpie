import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { clsx } from 'clsx'
import { X } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { OverlayBodyProps, OverlayFooterProps, OverlayHeaderParts, OverlayProps } from '../contract/overlay'
import { useDismissibleParts } from '../contract/overlay'
import { OUTLINE_START, SectionOutline } from '../contract/section'
import { ScrollArea } from './scroll-area'

// What a Dialog, a Sheet and a Drawer hold alike, drawn by styles/wren/components/overlay.css:
// the header with the title and a quiet close button, the body that scrolls, and the foot that
// sets the caller's buttons at its end; and the panel a Sheet and a Drawer are, along an edge of
// the screen. Each component sets on its own class what it draws apart.

/** The title and the line under it, then the close button, which does nothing while the panel is busy. */
export function OverlayHeader(props: {
  parts: OverlayHeaderParts
  title: React.ReactNode
  description?: React.ReactNode | undefined
  busy: boolean
}) {
  const { parts, title, description, busy } = props
  const labels = useLabels()
  return (
    <div className="wren-overlay-header">
      <div className="wren-overlay-heading">
        <parts.Title className="wren-overlay-title">{title}</parts.Title>
        {description && <parts.Description className="wren-overlay-description">{description}</parts.Description>}
      </div>
      <parts.Close disabled={busy} aria-label={labels.close} className="wren-overlay-close">
        <X size={16} aria-hidden="true" />
      </parts.Close>
    </div>
  )
}

/**
 * What a panel shows: wren's ScrollArea, which takes the height the panel has left and scrolls
 * inside it, reached by the keyboard while it does. The titles of the Sections in it start the
 * outline again, beside the panel's own.
 */
export function OverlayBody({ children }: OverlayBodyProps) {
  return (
    <ScrollArea className="wren-overlay-body">
      <div className="wren-overlay-body-content">
        <SectionOutline value={OUTLINE_START}>{children}</SectionOutline>
      </div>
    </ScrollArea>
  )
}

/** A panel's foot: the caller's buttons, at its end, a little apart. */
export function OverlayFooter({ children }: OverlayFooterProps) {
  return <div className="wren-overlay-footer">{children}</div>
}

/**
 * A modal panel along an edge of the screen, a Sheet's and a Drawer's, on the page's surface
 * over a veil that darkens the page. Escape, the close button, a press outside and a swipe
 * towards its edge each ask to close, unless it is busy, when a swipe lets the panel spring
 * back; a press outside does not under `disablePointerDismissal`. The header stays outside Base
 * UI's Content, so a drag that starts on it moves the panel, while text in the body can still
 * be selected.
 */
export function EdgePanel(props: OverlayProps & { edge: 'left' | 'right' | 'down'; className: string }) {
  const { title, description, busy = false, edge, className, children } = props
  const { root, outside, popup } = useDismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection={edge}>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className="wren-overlay-edge-backdrop" />
        <BaseDrawer.Viewport {...outside} className="wren-overlay-edge-viewport">
          <BaseDrawer.Popup {...popup} className={clsx('wren-overlay-edge', className)}>
            <OverlayHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="wren-overlay-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

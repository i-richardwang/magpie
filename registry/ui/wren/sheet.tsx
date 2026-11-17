import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { X } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { SheetBodyProps, SheetFooterProps, SheetProps } from '../contract/sheet'
import { useScrollEdges } from './scroll-edges'

// Sheets, drawn by styles/wren/components/sheet.css: a full-height panel on the page's surface
// along one edge of the screen, lined where it meets the page, over a veil that darkens it. It
// slides in from its edge, follows a finger or a pointer that drags it back, and leaves faster
// than it came. Its header holds the title and a quiet close button over a hairline, its body
// scrolls, and the foot sets the caller's buttons at its end.

/**
 * A modal panel at the screen's `side`. Escape, the close button, a press outside and a swipe
 * towards its edge each ask to close, unless it is busy, when a swipe lets the panel spring
 * back; a press outside does not under `disablePointerDismissal`. The header stays outside
 * Base UI's Content, so a drag that starts on it moves the panel, while text in the body can
 * still be selected.
 */
export function Sheet(props: SheetProps) {
  const labels = useLabels()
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
  return (
    <BaseDrawer.Root
      open={open}
      swipeDirection={side}
      disablePointerDismissal={busy || disablePointerDismissal}
      onOpenChange={(next, details) => {
        if (busy) details.cancel()
        else onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) onClosed?.()
      }}
    >
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className="wren-sheet-backdrop" />
        <BaseDrawer.Viewport className="wren-sheet-viewport">
          <BaseDrawer.Popup className="wren-sheet">
            <div className="wren-panel-header">
              <div className="wren-panel-heading">
                <BaseDrawer.Title className="wren-panel-title">{title}</BaseDrawer.Title>
                {description && (
                  <BaseDrawer.Description className="wren-panel-description">{description}</BaseDrawer.Description>
                )}
              </div>
              <BaseDrawer.Close disabled={busy} aria-label={labels.close} className="wren-panel-close">
                <X size={16} aria-hidden="true" />
              </BaseDrawer.Close>
            </div>
            <BaseDrawer.Content className="wren-panel-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/** What a sheet shows: it takes the height the panel has left, and scrolls inside it, reached by the keyboard while it does. */
export function SheetBody({ children }: SheetBodyProps) {
  const { box, inner, tabIndex } = useScrollEdges()
  return (
    <div ref={box} tabIndex={tabIndex} className="wren-panel-body">
      <div ref={inner}>{children}</div>
    </div>
  )
}

/** The sheet's foot, over a hairline: the caller's buttons, at its end, a little apart. */
export function SheetFooter({ children }: SheetFooterProps) {
  return <div className="wren-panel-footer">{children}</div>
}

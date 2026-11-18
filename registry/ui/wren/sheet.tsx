import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import { dismissibleParts } from '../contract/overlay'
import type { SheetProps } from '../contract/sheet'
import { PanelBody, PanelFooter, PanelHeader } from './panel'

// Sheets, drawn by styles/wren/components/sheet.css: a full-height panel on the page's surface
// along one edge of the screen, lined where it meets the page, over a veil that darkens it. It
// slides in from its edge, follows a finger or a pointer that drags it back, and leaves faster
// than it came. It holds a panel's header, over a hairline, body and foot (panel.tsx).

/**
 * A modal panel at the screen's `side`. Escape, the close button, a press outside and a swipe
 * towards its edge each ask to close, unless it is busy, when a swipe lets the panel spring
 * back; a press outside does not under `disablePointerDismissal`. The header stays outside
 * Base UI's Content, so a drag that starts on it moves the panel, while text in the body can
 * still be selected.
 */
export function Sheet(props: SheetProps) {
  const { title, description, side = 'right', busy = false, children } = props
  const { root, outside } = dismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection={side}>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className="wren-panel-edge-backdrop" />
        <BaseDrawer.Viewport {...outside} className="wren-panel-edge-viewport">
          <BaseDrawer.Popup className="wren-panel-edge wren-sheet">
            <PanelHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="wren-panel-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/** What a sheet shows, a panel's body: it takes the height the panel has left, and scrolls inside it. */
export const SheetBody = PanelBody

/** The sheet's foot, a panel's, over a hairline: the caller's buttons, at its end. */
export const SheetFooter = PanelFooter

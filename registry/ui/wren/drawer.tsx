import { Drawer as BaseDrawer } from '@base-ui/react/drawer'

import type { DrawerProps } from '../contract/drawer'
import { dismissibleParts } from '../contract/overlay'
import { PanelBody, PanelFooter, PanelHeader } from './panel'

// Drawers, drawn by styles/wren/components/drawer.css: a panel on the page's surface along the
// bottom edge of the screen, as wide as the screen, lined where it meets the page, over a veil
// that darkens it. It rises from the edge as tall as what it holds, follows a finger or a
// pointer that drags it down, and leaves faster than it came. It holds a panel's header, over a
// hairline, body and foot (panel.tsx).

/**
 * A modal panel at the bottom of the screen. Escape, the close button, a press outside and a
 * swipe down each ask to close, unless it is busy, when a swipe lets the panel spring back; a
 * press outside does not under `disablePointerDismissal`. The header stays outside Base UI's
 * Content, so a drag that starts on it moves the panel, while text in the body can still be
 * selected.
 */
export function Drawer(props: DrawerProps) {
  const { title, description, busy = false, children } = props
  const { root, outside } = dismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection="down">
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className="wren-panel-edge-backdrop" />
        <BaseDrawer.Viewport {...outside} className="wren-panel-edge-viewport">
          <BaseDrawer.Popup className="wren-panel-edge wren-drawer">
            <PanelHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="wren-panel-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/** What a drawer shows, a panel's body: it takes the height the panel has, and scrolls inside it once the panel can rise no higher. */
export const DrawerBody = PanelBody

/** The drawer's foot, a panel's, over a hairline: the caller's buttons, at its end. */
export const DrawerFooter = PanelFooter

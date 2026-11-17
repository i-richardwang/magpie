import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { X } from 'lucide-react'

import type { DrawerBodyProps, DrawerFooterProps, DrawerProps } from '../contract/drawer'
import { useLabels } from '../contract/labels'
import { useScrollEdges } from './scroll-edges'

// Drawers, drawn by styles/wren/components/drawer.css: a panel on the page's surface along the
// bottom edge of the screen, as wide as the screen, lined where it meets the page, over a veil
// that darkens it. It rises from the edge as tall as what it holds, follows a finger or a
// pointer that drags it down, and leaves faster than it came. Its header holds the title and a
// quiet close button over a hairline, its body scrolls, and the foot sets the caller's buttons
// at its end.

/**
 * A modal panel at the bottom of the screen. Escape, the close button, a press outside and a
 * swipe down each ask to close, unless it is busy, when a swipe lets the panel spring back; a
 * press outside does not under `disablePointerDismissal`. The header stays outside Base UI's
 * Content, so a drag that starts on it moves the panel, while text in the body can still be
 * selected.
 */
export function Drawer(props: DrawerProps) {
  const labels = useLabels()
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
  return (
    <BaseDrawer.Root
      open={open}
      swipeDirection="down"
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
        <BaseDrawer.Backdrop className="wren-drawer-backdrop" />
        <BaseDrawer.Viewport className="wren-drawer-viewport">
          <BaseDrawer.Popup className="wren-drawer">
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

/** What a drawer shows: it takes the height the panel has, and scrolls inside it once the panel can rise no higher, reached by the keyboard while it does. */
export function DrawerBody({ children }: DrawerBodyProps) {
  const { box, inner, tabIndex } = useScrollEdges()
  return (
    <div ref={box} tabIndex={tabIndex} className="wren-panel-body">
      <div ref={inner}>{children}</div>
    </div>
  )
}

/** The drawer's foot, over a hairline: the caller's buttons, at its end, a little apart. */
export function DrawerFooter({ children }: DrawerFooterProps) {
  return <div className="wren-panel-footer">{children}</div>
}

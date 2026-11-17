import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { X } from 'lucide-react'

import type { DrawerBodyProps, DrawerFooterProps, DrawerProps } from '../contract/drawer'
import { useLabels } from '../contract/labels'

// Drawers, drawn by styles/wren/components/drawer.css: a full-height panel on the raised
// surface along one edge of the screen, over a veil that darkens the page. It slides in from
// its edge, follows a finger or a pointer that drags it back, and leaves faster than it came.
// Its header holds the title and a quiet close button over a hairline, its body scrolls, and
// the foot sets the caller's buttons at its end.

/**
 * A modal panel at the screen's `side`. Escape, the close button, a press outside and a swipe
 * towards its edge each ask to close. The header stays outside Base UI's Content, so a drag
 * that starts on it moves the panel, while text in the body can still be selected.
 */
export function Drawer(props: DrawerProps) {
  const labels = useLabels()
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
        <BaseDrawer.Backdrop className="wren-drawer-backdrop" />
        <BaseDrawer.Viewport className="wren-drawer-viewport">
          <BaseDrawer.Popup className="wren-drawer">
            <div className="wren-drawer-header">
              <div className="wren-drawer-heading">
                <BaseDrawer.Title className="wren-drawer-title">{title}</BaseDrawer.Title>
                {description && (
                  <BaseDrawer.Description className="wren-drawer-description">{description}</BaseDrawer.Description>
                )}
              </div>
              <BaseDrawer.Close aria-label={labels.close} className="wren-drawer-close">
                <X size={16} aria-hidden="true" />
              </BaseDrawer.Close>
            </div>
            <BaseDrawer.Content className="wren-drawer-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

/** What a drawer shows: it takes the height the panel has left, and scrolls inside it. */
export function DrawerBody({ children }: DrawerBodyProps) {
  return <div className="wren-drawer-body">{children}</div>
}

/** The drawer's foot, over a hairline: the caller's buttons, at its end, a little apart. */
export function DrawerFooter({ children }: DrawerFooterProps) {
  return <div className="wren-drawer-footer">{children}</div>
}

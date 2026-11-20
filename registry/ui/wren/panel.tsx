import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { clsx } from 'clsx'
import { X } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { OverlayBodyProps, OverlayFooterProps, OverlayProps } from '../contract/overlay'
import { dismissibleParts } from '../contract/overlay'
import { ScrollArea } from './scroll-area'

// What a Dialog, a Sheet and a Drawer hold alike, drawn by styles/wren/components/panel.css: the
// header with the title and a quiet close button, the body that scrolls, and the foot that sets
// the caller's buttons at its end; and the panel a Sheet and a Drawer are, along an edge of the
// screen. Each component sets on its own class what it draws apart.

/** The title, the description and the close button of the Base UI component the panel is in (Dialog's, or Drawer's). */
interface HeaderParts {
  Title: React.ComponentType<{ className?: string | undefined; children?: React.ReactNode | undefined }>
  Description: React.ComponentType<{ className?: string | undefined; children?: React.ReactNode | undefined }>
  Close: React.ComponentType<{
    disabled?: boolean | undefined
    'aria-label'?: string | undefined
    className?: string | undefined
    children?: React.ReactNode | undefined
  }>
}

/** The title and the line under it, then the close button, which does nothing while the panel is busy. */
export function PanelHeader(props: {
  parts: HeaderParts
  title: React.ReactNode
  description?: React.ReactNode | undefined
  busy: boolean
}) {
  const { parts, title, description, busy } = props
  const labels = useLabels()
  return (
    <div className="wren-panel-header">
      <div className="wren-panel-heading">
        <parts.Title className="wren-panel-title">{title}</parts.Title>
        {description && <parts.Description className="wren-panel-description">{description}</parts.Description>}
      </div>
      <parts.Close disabled={busy} aria-label={labels.close} className="wren-panel-close">
        <X size={16} aria-hidden="true" />
      </parts.Close>
    </div>
  )
}

/**
 * What a panel shows: wren's ScrollArea, which takes the height the panel has left and scrolls
 * inside it, reached by the keyboard while it does.
 */
export function PanelBody({ children }: OverlayBodyProps) {
  return (
    <ScrollArea className="wren-panel-body">
      <div className="wren-panel-body-content">{children}</div>
    </ScrollArea>
  )
}

/** A panel's foot: the caller's buttons, at its end, a little apart. */
export function PanelFooter({ children }: OverlayFooterProps) {
  return <div className="wren-panel-footer">{children}</div>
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
  const { root, outside } = dismissibleParts(props)
  return (
    <BaseDrawer.Root {...root} swipeDirection={edge}>
      <BaseDrawer.Portal>
        <BaseDrawer.Backdrop className="wren-panel-edge-backdrop" />
        <BaseDrawer.Viewport {...outside} className="wren-panel-edge-viewport">
          <BaseDrawer.Popup className={clsx('wren-panel-edge', className)}>
            <PanelHeader parts={BaseDrawer} title={title} description={description} busy={busy} />
            <BaseDrawer.Content className="wren-panel-content">{children}</BaseDrawer.Content>
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.Root>
  )
}

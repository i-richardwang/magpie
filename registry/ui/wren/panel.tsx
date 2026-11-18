import { X } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { OverlayBodyProps, OverlayFooterProps } from '../contract/overlay'
import { ScrollArea } from './scroll-area'

// What a Dialog, a Sheet and a Drawer hold alike, drawn by styles/wren/components/panel.css: the
// header with the title and a quiet close button, the body that scrolls, and the foot that sets
// the caller's buttons at its end. Each component sets on its own class what it draws apart.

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
 * The 8px a body is scrolled from an end before that end counts as having more past it, so a
 * hairline that marks it does not flicker in at the first pixel.
 */
const EDGE_SLACK = 8

/**
 * What a panel shows: wren's ScrollArea, which takes the height the panel has left and scrolls
 * inside it, reached by the keyboard while it does, and marks an end with more past it.
 */
export function PanelBody({ children }: OverlayBodyProps) {
  return (
    <ScrollArea className="wren-panel-body" overflowEdgeThreshold={EDGE_SLACK}>
      <div className="wren-panel-body-content">{children}</div>
    </ScrollArea>
  )
}

/** A panel's foot: the caller's buttons, at its end, a little apart. */
export function PanelFooter({ children }: OverlayFooterProps) {
  return <div className="wren-panel-footer">{children}</div>
}

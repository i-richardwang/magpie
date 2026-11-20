import { useId, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PanelEmptyProps, SplitPageProps, SplitPane } from '../contract/split-page'
import { setSidePanelWidth, useSidePanelWidth } from '../contract/split-page'
import { ResizeEdge } from './resize-edge'
import { ScrollArea } from './scroll-area'

// A page in two panels, drawn by styles/wren/components/split-page.css: the main one, then the
// side one at the card's end, parted by a hairline, each with a page's header (page.css) and
// its own scroll. The side one stands narrower than the main one until it is made wider or
// narrower by dragging the hairline, as the sidebar's edge is, and keeps the width it was made
// for the next visit (setSidePanelWidth).
// Where the window is too narrow for both (below 992px), the side one sits under the main
// one, across the card, and is not resized.

/** How wide the side panel may be made, and how wide it is until it is made otherwise. */
const WIDTH = { min: 300, max: 600, initial: 360 }

const clampWidth = (px: number) => Math.min(WIDTH.max, Math.max(WIDTH.min, px))

export function SplitPage(props: SplitPageProps) {
  const labels = useLabels()
  const made = useSidePanelWidth()
  const width = clampWidth(made ?? WIDTH.initial)
  const [resizing, setResizing] = useState(false)
  return (
    <div className="wren-split-page" data-resizing={resizing || undefined}>
      <SplitPanel pane={props.main} place="main" />
      <SplitPanel
        pane={props.side}
        place="side"
        made={made !== null}
        style={{ '--wren-split-side-width': `${width}px` } as React.CSSProperties}
        edge={(controls) => (
          <ResizeEdge
            label={labels.resizePanel(props.side.title)}
            controls={controls}
            width={width}
            min={WIDTH.min}
            max={WIDTH.max}
            heldIn
            grows="start"
            onResize={setSidePanelWidth}
            onResizing={setResizing}
            className="wren-split-handle"
          />
        )}
      />
    </div>
  )
}

/** A panel: a region named by its title (the main one's the `h1`), its header, and what it holds, scrolling. */
function SplitPanel(props: {
  pane: SplitPane
  place: 'main' | 'side'
  /** The side one has been made a width, which only the main one's least width holds back. */
  made?: boolean | undefined
  style?: React.CSSProperties | undefined
  edge?: ((controls: string) => React.ReactNode) | undefined
}) {
  const { pane, place, made, style, edge } = props
  const titleId = useId()
  const bodyId = useId()
  const Title = place === 'main' ? 'h1' : 'h2'
  return (
    <section
      aria-labelledby={titleId}
      data-pane={place}
      data-made={made || undefined}
      className="wren-split-panel"
      style={style}
    >
      {edge?.(bodyId)}
      <header className="wren-page-header wren-split-header">
        <div className="wren-page-heading">
          <Title id={titleId} className="wren-page-title">
            {pane.title}
          </Title>
        </div>
        {pane.actions && <div className="wren-page-actions">{pane.actions}</div>}
      </header>
      <div id={bodyId} className="wren-split-body">
        <ScrollArea className="wren-split-scroll">
          <div className="wren-split-content">{pane.children}</div>
        </ScrollArea>
      </div>
    </section>
  )
}

/** The drawing over an empty panel's words: a blank card on the ground, three bars held in it. */
const EMPTY_DRAWING = (
  <svg aria-hidden="true" className="wren-split-empty-drawing" width="64" height="41" viewBox="0 0 64 41">
    <ellipse className="wren-split-empty-ground" cx="32" cy="35" rx="26" ry="5" />
    <rect className="wren-split-empty-card" x="14" y="2.5" width="36" height="30" rx="4" />
    <rect className="wren-split-empty-bar" x="21" y="10" width="22" height="3" rx="1.5" />
    <rect className="wren-split-empty-bar" x="21" y="16" width="22" height="3" rx="1.5" />
    <rect className="wren-split-empty-bar" x="21" y="22" width="13" height="3" rx="1.5" />
  </svg>
)

/**
 * What a panel says while it has nothing, as the apps' empty list says it: the drawing of a
 * blank card over the words, centred, with room over and under, at the same height in either
 * panel.
 */
export function PanelEmpty({ children }: PanelEmptyProps) {
  return (
    <div className="wren-split-empty">
      {EMPTY_DRAWING}
      <p className="wren-split-empty-title">{children}</p>
    </div>
  )
}

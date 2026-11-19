import { useEffect, useId, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PanelEmptyProps, SplitPageProps, SplitPane } from '../contract/split-page'
import { setSidePanelWidth, useSidePanelWidth } from '../contract/split-page'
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

/** How far one press of an arrow key moves the edge, and with Shift held. */
const STEP = { key: 10, fast: 50 }

const clampWidth = (px: number) => Math.min(WIDTH.max, Math.max(WIDTH.min, px))

export function SplitPage(props: SplitPageProps) {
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
          <ResizeHandle panel={props.side.title} controls={controls} width={width} onResizing={setResizing} />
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

/**
 * The hairline at the side panel's start, by which it is made wider or narrower: dragged, by
 * the arrow keys (Shift for larger steps, Home and End for its bounds), and given back its own
 * width by a double click. A drag that Escape ends puts it back where it started. It is lit
 * under the pointer and drawn in the brand while it is dragged.
 */
function ResizeHandle(props: {
  panel: string
  controls: string
  width: number
  onResizing: (resizing: boolean) => void
}) {
  const { panel, controls, width, onResizing } = props
  const labels = useLabels()
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const [dragging, setDragging] = useState(false)

  const end = (keep: boolean) => {
    const session = drag.current
    if (!session) return
    drag.current = null
    setDragging(false)
    onResizing(false)
    if (!keep) setSidePanelWidth(session.from)
  }

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drag.current) end(false)
    }
    document.addEventListener('keydown', cancel, true)
    return () => document.removeEventListener('keydown', cancel, true)
  })

  /** How wide the panel stands, which a narrow card can hold under the width it was given. */
  const shown = (edge: HTMLElement) => edge.parentElement?.offsetWidth || width

  /** The panel stands at the card's end, so it grows as its edge moves toward the start. */
  const grow = () => (document.dir === 'rtl' ? 1 : -1)

  return (
    <hr
      tabIndex={0}
      aria-label={labels.resizePanel(panel)}
      aria-controls={controls}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={WIDTH.min}
      aria-valuemax={WIDTH.max}
      data-resizing={dragging || undefined}
      className="wren-split-handle"
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, from: shown(event.currentTarget), moved: false }
      }}
      onPointerMove={(event) => {
        const session = drag.current
        if (!session) return
        const offset = event.clientX - session.x
        if (!session.moved) {
          if (Math.abs(offset) < 3) return
          session.moved = true
          setDragging(true)
          onResizing(true)
        }
        setSidePanelWidth(clampWidth(session.from + offset * grow()))
      }}
      onPointerUp={() => end(true)}
      onLostPointerCapture={() => end(true)}
      onPointerCancel={() => end(false)}
      onDoubleClick={() => setSidePanelWidth(null)}
      onKeyDown={(event) => {
        const step = event.shiftKey || event.key.startsWith('Page') ? STEP.fast : STEP.key
        const from = shown(event.currentTarget)
        const next: Record<string, number> = {
          ArrowLeft: from - step * grow(),
          ArrowRight: from + step * grow(),
          PageUp: from + step,
          PageDown: from - step,
          Home: WIDTH.min,
          End: WIDTH.max,
        }
        const to = next[event.key]
        if (to === undefined) return
        event.preventDefault()
        setSidePanelWidth(clampWidth(to))
      }}
    />
  )
}

/** The drawing over an empty panel's words: a blank card on the ground, three bars held in it. */
const EMPTY_DRAWING = (
  <svg aria-hidden="true" className="wren-panel-empty-drawing" width="64" height="41" viewBox="0 0 64 41">
    <ellipse className="wren-panel-empty-ground" cx="32" cy="35" rx="26" ry="5" />
    <rect className="wren-panel-empty-card" x="14" y="2.5" width="36" height="30" rx="4" />
    <rect className="wren-panel-empty-bar" x="21" y="10" width="22" height="3" rx="1.5" />
    <rect className="wren-panel-empty-bar" x="21" y="16" width="22" height="3" rx="1.5" />
    <rect className="wren-panel-empty-bar" x="21" y="22" width="13" height="3" rx="1.5" />
  </svg>
)

/**
 * What a panel says while it has nothing, as the apps' empty list says it: the drawing of a
 * blank card over the words, centred, with room over and under, at the same height in either
 * panel.
 */
export function PanelEmpty({ children }: PanelEmptyProps) {
  return (
    <div className="wren-panel-empty">
      {EMPTY_DRAWING}
      <p className="wren-panel-empty-title">{children}</p>
    </div>
  )
}

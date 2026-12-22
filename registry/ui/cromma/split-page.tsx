import { clsx } from 'clsx'
import { useId, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PanelBounds } from '../contract/resize-edge'
import { widthWithin } from '../contract/resize-edge'
import type { PanelEmptyProps, SplitPageProps } from '../contract/split-page'
import { setSidePanelWidth, useSidePanelWidth } from '../contract/split-page'
import { PANE, PaneScroll } from './pane'
import { ResizeEdge } from './resize-edge'

// A page in two panels, drawn by styles/cromma/components/split-page.css as CrommaCode sets a panel
// beside the chat: two panes on the canvas, 6px apart, each with its head and scrolling by
// itself. The side one is made wider or narrower by the gap before it, and keeps the width it was
// made for the next visit (setSidePanelWidth). On a frame too narrow for both, the side one
// stands under the main one, and is not resized.

/** How wide the side panel may be made, and how wide it is until it is made otherwise: as the sidebar. */
const WIDTH: PanelBounds = { min: 220, max: 520, initial: 264 }

export function SplitPage(props: SplitPageProps) {
  const { main, side } = props
  const labels = useLabels()
  const made = useSidePanelWidth()
  const width = widthWithin(WIDTH, made)
  const [resizing, setResizing] = useState(false)
  const mainTitle = useId()
  const sideTitle = useId()
  const sidePane = useId()
  return (
    <div className="cromma-split-page" data-resizing={resizing || undefined}>
      <div className="cromma-split-page-panes">
        <section aria-labelledby={mainTitle} className={clsx(PANE, 'cromma-split-page-main')}>
          <PaneScroll heading="h1" title={main.title} titleId={mainTitle} actions={main.actions}>
            <div className="cromma-split-page-content">{main.children}</div>
          </PaneScroll>
        </section>
        <div
          data-made={made !== null || undefined}
          className="cromma-split-page-side"
          style={{ '--cromma-split-page-side-width': `${width}px` } as React.CSSProperties}
        >
          <ResizeEdge
            label={labels.resizePanel(side.title)}
            controls={sidePane}
            made={made}
            bounds={WIDTH}
            heldIn
            grows="start"
            onResize={setSidePanelWidth}
            onResizing={setResizing}
            className="cromma-split-page-edge"
          />
          <section id={sidePane} aria-labelledby={sideTitle} className={clsx(PANE, 'cromma-split-page-side-pane')}>
            <PaneScroll heading="h2" title={side.title} titleId={sideTitle} actions={side.actions}>
              <div className="cromma-split-page-side-content">{side.children}</div>
            </PaneScroll>
          </section>
        </div>
      </div>
    </div>
  )
}

/** What a panel says while it has nothing: one line in the secondary ink, in the panel's middle. */
export function PanelEmpty({ children }: PanelEmptyProps) {
  return <p className="cromma-split-page-empty">{children}</p>
}

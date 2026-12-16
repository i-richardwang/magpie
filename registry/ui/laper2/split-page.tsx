import { clsx } from 'clsx'
import { useId, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PanelBounds } from '../contract/resize-edge'
import { widthWithin } from '../contract/resize-edge'
import type { PanelEmptyProps, SplitPageProps } from '../contract/split-page'
import { setSidePanelWidth, useSidePanelWidth } from '../contract/split-page'
import { PageHeader } from './page'
import { ResizeEdge } from './resize-edge'
import { ScrollArea } from './scroll-area'
import { TICKET, TICKET_BAND, TICKET_HEAD, TICKET_LOWER, TICKET_TITLE, TicketTear } from './ticket'
import { Truncate } from './truncate'

// A page in two panels, drawn by styles/laper2/components/split-page.css as Laper sets a page
// beside its inspector: two cards on the desk, 8px apart. The main one is a page's chassis,
// headed by a page's header bar; the side one at its end is a ticket (parts/ticket.css), its
// title etched into the band and its perforation level with the header's rule. Each scrolls by
// itself. The side one is made wider or narrower by Laper's resize handle in the gap, and keeps
// the width it was made for the next visit (setSidePanelWidth). On a frame narrower than Laper's
// lg (split-page.css), the side one stands under the main one, and is not resized.

/** How wide the side panel may be made, and how wide it is until it is made otherwise: from Laper's list ticket's 240. */
const WIDTH: PanelBounds = { min: 240, max: 400, initial: 264 }

export function SplitPage(props: SplitPageProps) {
  const { main, side } = props
  const labels = useLabels()
  const made = useSidePanelWidth()
  const width = widthWithin(WIDTH, made)
  const [resizing, setResizing] = useState(false)
  const mainTitle = useId()
  const sideTitle = useId()
  const sideBody = useId()
  return (
    <div className="laper2-split-page" data-resizing={resizing || undefined}>
      <div className="laper2-split-cards">
        <section aria-labelledby={mainTitle} className="laper2-chassis laper2-split-main">
          <PageHeader title={main.title} titleId={mainTitle} actions={main.actions} />
          <ScrollArea scrollRestoration className="laper2-split-scroll">
            <div className="laper2-split-content">{main.children}</div>
          </ScrollArea>
        </section>
        <section
          aria-labelledby={sideTitle}
          data-made={made !== null || undefined}
          className={clsx(TICKET, 'laper2-split-side')}
          style={{ '--laper2-split-side-width': `${width}px` } as React.CSSProperties}
        >
          <ResizeEdge
            label={labels.resizePanel(side.title)}
            controls={sideBody}
            made={made}
            bounds={WIDTH}
            heldIn
            grows="start"
            onResize={setSidePanelWidth}
            onResizing={setResizing}
            className="laper2-split-edge"
          />
          <div className={TICKET_HEAD}>
            <div className={TICKET_BAND}>
              <h2 id={sideTitle} className={TICKET_TITLE}>
                <Truncate>{side.title}</Truncate>
              </h2>
              {side.actions && <div className="laper2-split-tools">{side.actions}</div>}
            </div>
          </div>
          <TicketTear />
          <div id={sideBody} className={TICKET_LOWER}>
            <ScrollArea scrollRestoration fade className="laper2-split-scroll">
              <div className="laper2-split-side-content">{side.children}</div>
            </ScrollArea>
          </div>
        </section>
      </div>
    </div>
  )
}

/** What a panel says while it has nothing, as Laper's inspector says it: one line in the secondary ink, centred. */
export function PanelEmpty({ children }: PanelEmptyProps) {
  return <p className="laper2-split-empty">{children}</p>
}

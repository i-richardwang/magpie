import { useId } from 'react'

import type { PanelEmptyProps, SplitPageProps, SplitPane } from '../contract/split-page'
import { PanelScroll } from './page'

/**
 * A page in two panels, as Laper's Community: the main one, then a side one at least 320px
 * wide (2.5fr : 0.9fr), 8px apart, each with its own header, a lower one than a Page's (43px,
 * its line under it, as Laper's), and its own scroll. What a panel holds runs to its edges
 * and keeps the gutter itself (CardGrid, PaneList, PanelEmpty). Until the window is wide
 * enough for both, the side one sits under the main one, the two sharing the height as the
 * grid shares it between rows (each its part, and more where it holds more), each still
 * scrolling by itself and drawn as a panel on a phone too. Laper's panels are not resized.
 */
export function SplitPage(props: SplitPageProps) {
  return (
    <div className="grid min-h-0 flex-1 gap-2 lg:grid-cols-[minmax(0,2.5fr)_minmax(320px,0.9fr)]">
      <SplitPanel pane={props.main} place="main" />
      <SplitPanel pane={props.side} place="side" />
    </div>
  )
}

/**
 * A panel of a SplitPage, a region named by its title, which tells what it holds whether it is
 * the main one or the side one (`data-pane`). Its header is one row at least 43px tall, the
 * title in the body's weight, whole over as many lines as it takes, and the actions at its end,
 * the line its own foot.
 */
function SplitPanel({ pane, place }: { pane: SplitPane; place: 'main' | 'side' }) {
  const titleId = useId()
  const Title = place === 'main' ? 'h1' : 'h2'
  return (
    <section
      aria-labelledby={titleId}
      data-pane={place}
      className="group/pane @container flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-line-faint bg-panel"
    >
      <header className="page-body flex min-h-[43px] shrink-0 items-center justify-between gap-4 border-b border-line py-1.5">
        <Title id={titleId} className="min-w-0 text-title leading-tight wrap-anywhere">
          {pane.title}
        </Title>
        {pane.actions && <div className="flex shrink-0 items-center gap-2">{pane.actions}</div>}
      </header>
      <PanelScroll>{pane.children}</PanelScroll>
    </section>
  )
}

/**
 * What a SplitPage's panel says in place of what it does not have, as Laper's EmptyState in
 * its panels: one line in ink, centred under the room Laper's drawing takes, in a stack at
 * least 208px tall that rises into place. In the main panel it keeps the panel's gutter and
 * has the larger size (a 256px by 192px room, 14px words); in the side one it runs to the
 * edges and has the smaller (176px by 132px, 13px). The room stays blank: Laper draws there a
 * spot made for what the panel holds (a little library for the shared scripts, a scoreboard for
 * the ranks), and a panel here names nothing to draw for (D39).
 */
export function PanelEmpty({ children }: PanelEmptyProps) {
  return (
    <div className="group-data-[pane=main]/pane:page-body group-data-[pane=main]/pane:py-4 group-data-[pane=main]/pane:md:py-6">
      <div className="empty-rise flex min-h-52 flex-col items-center justify-center gap-3 px-6 py-10 text-center group-data-[pane=side]/pane:gap-2 group-data-[pane=side]/pane:px-4 group-data-[pane=side]/pane:py-6">
        <span aria-hidden="true" className="aspect-4/3 w-64 max-w-full shrink-0 group-data-[pane=side]/pane:w-44" />
        <p className="text-title font-medium text-ink group-data-[pane=side]/pane:text-body">{children}</p>
      </div>
    </div>
  )
}

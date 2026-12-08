import { useId } from 'react'

import type { PanelEmptyProps, SplitPageProps, SplitPane } from '../contract/split-page'
import { PanelScroll } from './page'

/**
 * A page in two panels, as Laper's Community: the main one, then a side one at least 320px
 * wide (2.5fr : 0.9fr), 8px apart, each with its own header, a lower one than a Page's (43px,
 * its line under it, as Laper's), and its own scroll. The main panel holds what it holds in the
 * gutter its header keeps (page-body), 16px above and below, 24px from md, as Laper's panels
 * do unless told otherwise; what the side one holds runs to its edges, as Laper's leaderboard
 * has its rows (a PaneList, a PanelEmpty), and its header stands as far in as their words.
 *
 * The two stand side by side once the page is 48rem wide, which Laper's page is where its
 * window first sets them so (lg, beside its 240px sidebar), so the main one is never left
 * narrower than Laper leaves it (440px); measured on the page itself, not the window, as a page
 * is not always the window less the sidebar. Narrower, the side one sits under the main one, the
 * two sharing the height as the grid shares it between rows (each its part, and more where it
 * holds more), each still scrolling by itself and drawn as a panel on a phone too. Laper's
 * panels are not resized.
 */
export function SplitPage(props: SplitPageProps) {
  return (
    <div className="@container/split flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 gap-2 @3xl/split:grid-cols-[minmax(0,2.5fr)_minmax(320px,0.9fr)]">
        <SplitPanel pane={props.main} place="main" />
        <SplitPanel pane={props.side} place="side" />
      </div>
    </div>
  )
}

/**
 * How far in a panel's words stand. The main one's header and what it holds keep the page's
 * gutter (page-body). The side one's header and its entries (a PaneItem's) stand at one inset,
 * `--pane-inset`, so its title heads the column the entries' words and avatars make and its
 * actions end where they do: beside the main one, a column of its own, at Laper's leaderboard
 * entries' 12px; under it, part of the page's column, at the page's gutter (page-gutter), as
 * the main one's. Laper sets the side one's header in the page's gutter beside the main one
 * too, 20px out from its entries (D132).
 */
const INSET = {
  main: { panel: '', header: 'page-body' },
  side: {
    panel: 'page-gutter [--pane-inset:var(--gutter)] @3xl/split:[--pane-inset:--spacing(3)]',
    header: 'px-(--pane-inset)',
  },
}

/**
 * A panel of a SplitPage, a region named by its title, which tells what it holds whether it is
 * the main one or the side one (`data-pane`). Its header, the line its own foot, is the title in
 * the body's weight, whole over as many lines as it takes, and its actions beside it at the
 * end while the title fits beside them on its line, as a Page's header holds them; otherwise
 * the title takes the row and they go under it, still at the end. Each of its rows is at least
 * 30px tall, in pixels as Laper's header is, so with 6px over and under and its line a header
 * of one row is Laper's 43px, a small button standing on its middle, and a title over more
 * lines starts where a title of one does.
 */
function SplitPanel({ pane, place }: { pane: SplitPane; place: 'main' | 'side' }) {
  const titleId = useId()
  const Title = place === 'main' ? 'h1' : 'h2'
  return (
    <section
      aria-labelledby={titleId}
      data-pane={place}
      className={`group/pane @container flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-line-faint bg-panel ${INSET[place].panel}`}
    >
      <header
        className={`${INSET[place].header} flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-[6px]`}
      >
        <Title id={titleId} className="flex min-h-[30px] min-w-0 items-center text-title leading-tight wrap-anywhere">
          {pane.title}
        </Title>
        {pane.actions && (
          <div className="ml-auto flex min-h-[30px] flex-wrap items-center justify-end gap-2">{pane.actions}</div>
        )}
      </header>
      <PanelScroll>
        {place === 'main' ? <div className="page-body py-4 md:py-6">{pane.children}</div> : pane.children}
      </PanelScroll>
    </section>
  )
}

/**
 * What a SplitPage's panel says in place of what it does not have, as Laper's EmptyState in
 * its panels: one line in ink, centred under the room Laper's drawing takes, in a stack at
 * least 208px tall that rises into place. In the main panel, inside its gutter, it has the
 * larger size (a 256px by 192px room, 14px words); in the side one, which runs to the edges,
 * the smaller (176px by 132px, 13px). The room stays blank: Laper draws there a spot made for
 * what the panel holds (a little library for the shared scripts, a scoreboard for the ranks),
 * and a panel here names nothing to draw for (D39). Where the panels stand one under the other,
 * they share the page's height, and a room that shows nothing would push the words out of a
 * short one's view, so there the words stand alone.
 */
export function PanelEmpty({ children }: PanelEmptyProps) {
  return (
    <div className="empty-rise flex min-h-52 flex-col items-center justify-center gap-3 px-6 py-10 text-center group-data-[pane=side]/pane:gap-2 group-data-[pane=side]/pane:px-4 group-data-[pane=side]/pane:py-6">
      <span
        aria-hidden="true"
        className="aspect-4/3 w-64 max-w-full shrink-0 group-data-[pane=side]/pane:w-44 @max-3xl/split:hidden"
      />
      <p className="text-title font-medium text-ink group-data-[pane=side]/pane:text-body">{children}</p>
    </div>
  )
}

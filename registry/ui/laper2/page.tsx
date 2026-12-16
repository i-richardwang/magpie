import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useRef } from 'react'

import { currentPageProps } from '../contract/current'
import type { PageLinkProps, PageProps } from '../contract/page'
import { useScrollingRow } from '../contract/scrolling-row'
import { ScrollArea } from './scroll-area'
import { TRACK_ITEM, TrackThumb, TrackWords, trackClass, trackRowClass, useThumb } from './track'
import { TruncateTrigger } from './truncate'

// A page, drawn by styles/laper2/components/page.css as Laper's app page: a chassis card on the
// desk (parts/chassis.css), headed by a 46px header bar with the title at its start and the
// controls at its end over an etched rule, and under it what the page holds, scrolling. Its
// sub-pages stand in a toolbar row under the header, as Laper's Assets page sets its switch
// there, on the track a segmented control is drawn on (parts/track.css). A SplitPage heads its
// main panel with the same header.

/**
 * A page's header bar, 46px: the title at its start, the state 8px after it (under it where the
 * two do not fit), and the controls at its end, which stay beside the title while it keeps 10rem
 * there (all of it, where it is shorter), and else wrap onto lines of their own under it.
 */
export function PageHeader(props: {
  title: string
  /** The title's id, for what it names. */
  titleId?: string | undefined
  /** The state beside the title: a Tag, a Status. */
  status?: React.ReactNode | undefined
  /** The controls at its end. */
  actions?: React.ReactNode | undefined
}) {
  const { title, titleId, status, actions } = props
  return (
    <header className="laper2-page-header">
      <div className="laper2-page-heading">
        <h1 id={titleId} data-title={title} className="laper2-page-title">
          {title}
        </h1>
        {status && <div className="laper2-page-status">{status}</div>}
      </div>
      {actions && <div className="laper2-page-actions">{actions}</div>}
    </header>
  )
}

/**
 * The sub-pages, the toolbar row a navigation landmark and the track's row the links, the thumb
 * under the one whose link says it is in view (`aria-current`), which is scrolled into view where
 * they are more than the row shows, as is a link the keyboard reaches.
 */
function Subpages({ title, children }: { title: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const thumb = useThumb(row, 'aria-current')
  const scrolling = useScrollingRow(row, 'aria-current')
  return (
    <nav aria-label={title} className="laper2-page-subpages">
      <div className={trackClass('choice', 'sm')}>
        <div ref={row} {...thumb} {...scrolling} className={trackRowClass('scrolls')}>
          <TrackThumb />
          {children}
        </div>
      </div>
    </nav>
  )
}

export function Page(props: PageProps) {
  const { title, status, actions, subpages, children } = props
  return (
    <div className="laper2-chassis laper2-page">
      <PageHeader title={title} status={status} actions={actions} />
      {subpages && <Subpages title={title}>{subpages}</Subpages>}
      <ScrollArea scrollRestoration className="laper2-page-body">
        <div className="laper2-page-content">{children}</div>
      </ScrollArea>
    </div>
  )
}

/**
 * A sub-page, an item of the track: an `<a>`, or the router's link through `render`. Its name is
 * cut where it is wider than the track lets it be, and shown whole on demand.
 */
export function PageLink(props: PageLinkProps) {
  return (
    <TruncateTrigger>
      <Link {...props} />
    </TruncateTrigger>
  )
}

/** The link itself, given what the TruncateTrigger round it hands it. */
function Link(props: PageLinkProps) {
  const { current, render, children, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      { className: TRACK_ITEM, children: <TrackWords>{children}</TrackWords> },
      currentPageProps(current),
      rest,
    ),
  })
}

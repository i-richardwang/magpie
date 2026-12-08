import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { useRef } from 'react'

import { currentPageProps } from '../contract/current'
import type { PageLinkProps, PageProps } from '../contract/page'
import { useScrollName } from '../contract/scroll-area'
import { useScrollingRow } from '../contract/scrolling-row'
import { TRACK_ITEM, TrackThumb, TrackWords, trackClass, trackRowClass, useThumb } from './track'
import { TruncateTrigger } from './truncate'

// A page, drawn by styles/wren/components/page.css: a low header with the title at its start
// and the controls at its end, on the card with no line under it, and under it what the page
// holds in one centred column that scrolls. Its sub-pages are listed at the head of the column
// on the track Tabs are drawn on (styles/wren/parts/track.css), the one in view lifted on a
// thumb that slides to the next. A SplitPage heads each of its panels with the page's header.

const HEADER_PLACES = {
  main: 'wren-page-header-main',
  side: 'wren-page-header-side',
}

export interface PageHeaderProps {
  /** What it heads: the page, or the main panel of a SplitPage, its title the `h1`; or a side panel, its title an `h2`. */
  place: keyof typeof HEADER_PLACES
  title: string
  /** The title's id, for what it names. */
  titleId?: string | undefined
  /** The state beside the title: a Tag, a Status. */
  status?: React.ReactNode | undefined
  /** The controls at its end. */
  actions?: React.ReactNode | undefined
}

/**
 * A page's header, 44px: the title in the body's size at its start, the state beside it (under
 * it where the two do not fit, its words cut where they are wider than the room), and the
 * controls at its end, which stay beside the title while it keeps 10rem there (all of it, where
 * it is shorter), and else wrap onto lines of their own under it. A side panel's header stands
 * as far in as the words of what it heads.
 */
export function PageHeader(props: PageHeaderProps) {
  const { place, title, titleId, status, actions } = props
  const Title = place === 'main' ? 'h1' : 'h2'
  return (
    <header className={clsx('wren-page-header', HEADER_PLACES[place])}>
      <div className="wren-page-heading">
        <Title id={titleId} data-title={title} className="wren-page-title">
          {title}
        </Title>
        {status && <div className="wren-page-status">{status}</div>}
      </div>
      {actions && <div className="wren-page-actions">{actions}</div>}
    </header>
  )
}

/**
 * The sub-pages, the track's ground a navigation landmark and its row the links, the thumb under
 * the one whose link says it is in view (`aria-current`), which is scrolled into view where they
 * are more than the row shows, as is a link the keyboard reaches.
 */
function Subpages({ title, children }: { title: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const thumb = useThumb(row, 'aria-current')
  const scrolling = useScrollingRow(row, 'aria-current')
  return (
    <nav aria-label={title} className={clsx(trackClass('views', 'md'), 'wren-page-subpages')}>
      <div ref={row} {...thumb} {...scrolling} className={trackRowClass('scrolls')}>
        <TrackThumb />
        {children}
      </div>
    </nav>
  )
}

export function Page(props: PageProps) {
  const { title, status, actions, subpages, children } = props
  const scrollName = useScrollName()
  return (
    <div className="wren-page">
      <PageHeader place="main" title={title} status={status} actions={actions} />
      <div {...scrollName} className="wren-page-body">
        <div className="wren-page-content">
          {subpages && <Subpages title={title}>{subpages}</Subpages>}
          {children}
        </div>
      </div>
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

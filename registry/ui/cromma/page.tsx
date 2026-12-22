import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { useRef } from 'react'

import { currentPageProps } from '../contract/current'
import type { PageLinkProps, PageProps } from '../contract/page'
import { useScrollingRow } from '../contract/scrolling-row'
import { PANE, PaneScroll } from './pane'
import { TRACK_ITEM, TrackThumb, TrackWords, trackClass, trackRowClass, useThumb } from './track'
import { TruncateTrigger } from './truncate'

// A page, drawn by styles/cromma/components/page.css as a pane of CrommaCode's window (pane.tsx): its
// head as the chat's, the title at its start and the controls at its end, and what the page
// holds scrolling under it. Its sub-pages stand on the head's second line, in the groove a
// panel's views are chosen in (parts/track.css).

/**
 * The sub-pages, their line a navigation landmark and the track's row the links, the thumb
 * under the one whose link says it is in view (`aria-current`), which is scrolled into view where
 * they are more than the row shows, as is a link the keyboard reaches.
 */
function Subpages({ title, children }: { title: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const thumb = useThumb(row, 'aria-current')
  const scrolling = useScrollingRow(row, 'aria-current')
  return (
    <nav aria-label={title} className="cromma-page-subpages">
      <div className={trackClass('sm')}>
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
    <div className={clsx(PANE, 'cromma-page')}>
      <PaneScroll
        heading="h1"
        title={title}
        status={status}
        actions={actions}
        more={subpages && <Subpages title={title}>{subpages}</Subpages>}
      >
        <div className="cromma-page-content">{children}</div>
      </PaneScroll>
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

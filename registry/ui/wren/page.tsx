import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useEffect, useRef } from 'react'

import type { PageLinkProps, PageProps } from '../contract/page'
import { placeThumb } from './segmented'

// A page, drawn by styles/wren/components/page.css: a low header with the title at its start
// and the controls at its end, on the card with no line under it, and under it what the page
// holds in one centred column that scrolls. Its sub-pages are listed at the head of the column
// as Tabs are drawn, the one in view lifted on a thumb that slides to the next.

/** The track the sub-pages are listed on, a Segmented's at its default size as Tabs wear it. */
const TRACK = 'wren-segmented wren-segmented-md wren-tabs-list'

/**
 * Keeps the thumb under the sub-page in view: as the track changes size, and as the link that
 * says it is in view changes, which a router's links say themselves without the page drawing
 * again.
 */
function useSubpageThumb() {
  const track = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = track.current
    if (!element) return
    const place = () => placeThumb(element, element.querySelector<HTMLElement>(':scope > [aria-current="page"]'))
    place()
    const resized = new ResizeObserver(place)
    resized.observe(element)
    const changed = new MutationObserver(place)
    changed.observe(element, { subtree: true, childList: true, attributeFilter: ['aria-current'] })
    return () => {
      resized.disconnect()
      changed.disconnect()
    }
  }, [])
  return track
}

function Subpages({ title, children }: { title: string; children: React.ReactNode }) {
  const track = useSubpageThumb()
  return (
    <nav aria-label={title} className="wren-page-subpages">
      <div ref={track} className={TRACK}>
        <span aria-hidden="true" className="wren-segmented-thumb wren-page-thumb" />
        {children}
      </div>
    </nav>
  )
}

/**
 * The header is 44px: the title in the body's size at its start, the state beside it, and the
 * controls at its end, wrapping onto lines of their own where they do not fit beside it.
 */
export function Page(props: PageProps) {
  const { title, status, actions, subpages, children } = props
  return (
    <div className="wren-page">
      <header className="wren-page-header">
        <div className="wren-page-heading">
          <h1 className="wren-page-title">{title}</h1>
          {status && <div className="wren-page-status">{status}</div>}
        </div>
        {actions && <div className="wren-page-actions">{actions}</div>}
      </header>
      <div className="wren-page-body">
        <div className="wren-page-content">
          {subpages && <Subpages title={title}>{subpages}</Subpages>}
          {children}
        </div>
      </div>
    </div>
  )
}

/** A sub-page, drawn as a tab is: an `<a>`, or the router's link through `render`. */
export function PageLink(props: PageLinkProps) {
  const { current, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: 'wren-segmented-option wren-tabs-tab wren-page-link',
        // A router's link says it is the one in view itself; a plain one is told.
        ...(current ? { 'aria-current': 'page' as const } : {}),
      },
      rest,
    ),
  })
}

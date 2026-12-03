import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { useRef } from 'react'

import { currentPageProps } from '../contract/current'
import { focusIntoView } from '../contract/focus'
import type { PageLinkProps, PageProps } from '../contract/page'
import { useScrollName } from '../contract/scroll-area'
import { useThumb } from './segmented'
import { TAB, TABS_LIST } from './tabs'

// A page, drawn by styles/wren/components/page.css: a low header with the title at its start
// and the controls at its end, on the card with no line under it, and under it what the page
// holds in one centred column that scrolls. Its sub-pages are listed at the head of the column
// as Tabs are drawn, the one in view lifted on a thumb that slides to the next.

/**
 * The sub-pages, the thumb under the one whose link says it is in view (`aria-current`). Where
 * they are more than the track shows, a link the keyboard reaches is scrolled whole into view,
 * as the browser does not scroll one already partly in sight; a pressed one is left where it is,
 * so the link under the pointer stays the one pressed.
 */
function Subpages({ title, children }: { title: string; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const thumb = useThumb(track, 'aria-current')
  return (
    <nav aria-label={title} className="wren-page-subpages" onFocus={focusIntoView}>
      <div ref={track} {...thumb} className={TABS_LIST}>
        <span aria-hidden="true" className="wren-segmented-thumb" />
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
  const scrollName = useScrollName()
  return (
    <div className="wren-page">
      <header className="wren-page-header">
        <div className="wren-page-heading">
          <h1 className="wren-page-title">{title}</h1>
          {status && <div className="wren-page-status">{status}</div>}
        </div>
        {actions && <div className="wren-page-actions">{actions}</div>}
      </header>
      <div {...scrollName} className="wren-page-body">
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
    props: mergeProps<'a'>({ className: clsx(TAB, 'wren-page-link') }, currentPageProps(current), rest),
  })
}

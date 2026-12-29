import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useRef } from 'react'

import { currentPageProps } from '../contract/current'
import type { PageLinkProps, PageProps } from '../contract/page'
import { useScrollingRow } from '../contract/scrolling-row'
import { ScrollArea } from './scroll-area'
import { Truncate, TruncateTrigger } from './truncate'

/**
 * A page in the panel, as Laper's MainPageLayout: its title, the state it is in beside it,
 * and its actions (pills, segments) in one row, at least 56px tall (py-3 round its 32px
 * pills), a line, and the content scrolling beneath, header and content one column
 * (page-header and page-body). Actions sit at the row's end; where they do not all fit beside the title
 * (PanelHeader), they wrap onto lines of their own under it, still at the end, so every one
 * stays in view; a title longer than its row wraps, as Laper's does, and the state goes under
 * it where the two do not fit side by side. A page with sub-pages sets their list in a 200px
 * column on the tray, as Laper's settings do; until the window is wide enough to spare the
 * column, it runs across the top, scrolling sideways (D7) and fading at an end with more past
 * it, the sub-page in view brought into view as the page opens and as it changes, and one the
 * keyboard reaches as it does, each whole with its ring clear of the fade.
 */
export function Page(props: PageProps) {
  return (
    <Panel>
      <PanelHeader title={props.title} status={props.status} actions={props.actions} />
      <div className="flex min-h-0 flex-1 flex-col rounded-b-[inherit] lg:flex-row">
        {props.subpages && <Subpages title={props.title}>{props.subpages}</Subpages>}
        {/* Beside the sub-pages' column, its foot's start is the column's, not the panel's corner. */}
        <PanelScroll className={props.subpages ? 'lg:rounded-es-none' : undefined}>
          {/* At least as tall as the panel, so a form can reach its foot (PageForm). */}
          <div className="page-body flex min-h-full flex-col gap-4 pt-4 pb-(--page-foot) md:pt-6">{props.children}</div>
        </PanelScroll>
      </div>
    </Panel>
  )
}

/**
 * The sub-pages: the tray the column or the strip is drawn on, a navigation landmark, and in it
 * the row of links, which across the top scrolls inside the tray, keeping the tray whole, and
 * fades over the blank between two links' names (each one's px-3 and the gap) and a little more.
 */
function Subpages({ title, children }: { title: string; children: React.ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  const scrolling = useScrollingRow(row, 'aria-current')
  return (
    <nav aria-label={title} className="flex shrink-0 border-line bg-tray max-lg:border-b lg:w-50 lg:border-r">
      <div
        ref={row}
        {...scrolling}
        className="flex min-w-0 flex-1 gap-1 px-1 py-2 max-lg:scroll-hidden max-lg:scroll-fade-x max-lg:overflow-x-auto max-lg:[--fade-blank:calc(2*--spacing(3)+--spacing(1))] md:px-3 lg:flex-col lg:p-2"
      >
        {children}
      </div>
    </nav>
  )
}

/**
 * The panel a page is drawn in, on the canvas beside the sidebar; on a phone, the page itself.
 * The container its header's gutter is measured against (page-header).
 */
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section className="@container flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden contain-layout bg-page md:rounded-xl md:border md:border-line-faint md:bg-panel">
      {children}
    </section>
  )
}

/**
 * Where a panel's content scrolls, a Page's or a SplitPage's: the container its gutter is
 * measured against (page-body). The root keeps the panel's bottom corners for the focus ring.
 * The panel already clips there, so the viewport can scroll in a plain rectangle without a
 * second moving mask over the same content.
 */
export function PanelScroll({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string | undefined
}) {
  return (
    <ScrollArea
      scrollRestoration
      className={`@container own:min-w-0 flex-1 rounded-b-[inherit] [&>.scroll-room]:rounded-none ${className}`}
    >
      {children}
    </ScrollArea>
  )
}

/**
 * A page's header: its title, the state beside it and its actions in one row, at least 56px
 * tall, then a line. The title is whole, over as many lines as it takes; the state goes under
 * it where the two do not fit side by side, rather than squeezed beside it. The actions stay
 * beside the two while the title keeps 10rem beside them (all of it, where it is shorter), the
 * title taking what the actions leave and wrapping in it, and go under them on a line of their
 * own only where it would not.
 */
function PanelHeader(props: {
  title: string
  status?: React.ReactNode | undefined
  actions?: React.ReactNode | undefined
}) {
  return (
    <>
      {/* Inset by the gutter its content keeps. */}
      <header className="page-header flex min-h-14 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <div data-title={props.title} className={`grow basis-[min-content] ${TITLE_FLOOR}`}>
          <div className="flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
            <h1 className="text-title leading-tight wrap-anywhere">{props.title}</h1>
            {props.status}
          </div>
        </div>
        {props.actions && <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{props.actions}</div>}
      </header>
      <div aria-hidden="true" className="h-px shrink-0 bg-line" />
    </>
  )
}

/**
 * What holds the title and its state at least as wide as the title's first 10rem: the title
 * again (`data-title`), unseen, as tall as nothing and on one line, cut at that width.
 */
const TITLE_FLOOR =
  'after:invisible after:block after:h-0 after:max-w-40 after:overflow-clip after:text-title after:whitespace-nowrap after:content-[attr(data-title)]'

/**
 * A sub-page in the list, as Laper's settings tabs (px-3 py-2, 12/16.5, 150ms): the one in view
 * in semibold ink on a faint ground (accent at 8%), the rest in grey, under the pointer on a
 * fainter one (3%), so what is under the pointer never looks chosen; each as wide as its name in
 * semibold, so the one in view moves none beside it, the arrow kept over it. None is wider than
 * the row's content box, across the top or in the column (the row as wide as it shows, less its
 * own padding, taken off once), its name cut there and shown whole on demand.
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
  const { current = false, render, children, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      'data-widest': children,
      ...mergeProps<'a'>(
        { className: SUBPAGE_LINK, children: <Truncate>{children}</Truncate> },
        currentPageProps(current),
        rest,
      ),
    },
  })
}

const SUBPAGE_LINK =
  'held-width-semibold block shrink-0 cursor-default rounded-lg px-3 py-2 text-caption leading-snug whitespace-nowrap text-ink-2 transition-colors duration-(--duration-fast) ease-standard max-w-full not-aria-[current=page]:hover:bg-hover/3 aria-[current=page]:bg-hover/8 aria-[current=page]:font-semibold aria-[current=page]:text-ink'

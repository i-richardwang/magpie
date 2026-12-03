import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import { currentPageProps } from '../contract/current'
import { focusIntoView } from '../contract/focus'
import type { PageLinkProps, PageProps } from '../contract/page'
import { ScrollArea } from './scroll-area'

/**
 * A page in the panel, as Laper's MainPageLayout: its title, the state it is in beside it,
 * and its actions (pills, segments) in one row, at least 56px tall (py-3 round its 32px
 * pills), a line, and the content scrolling beneath, header and content one column
 * (page-body). Actions sit at the row's end; where they do not all fit beside the title (a
 * phone), they wrap onto lines of their own under it, still at the end, so every one stays in
 * view; a title longer than its row wraps, as Laper's does. A page with sub-pages sets their
 * list in a 200px column on the tray, as Laper's settings do; until the window is wide enough
 * to spare the column, it runs across the top, scrolling sideways (D7), a sub-page the
 * keyboard reaches brought wholly into view with its ring clear of the ends.
 */
export function Page(props: PageProps) {
  return (
    <Panel>
      <PanelHeader title={props.title} status={props.status} actions={props.actions} />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {props.subpages && (
          <nav
            aria-label={props.title}
            onFocus={focusIntoView}
            className="flex shrink-0 gap-1 border-line bg-tray px-1 py-2 max-lg:scroll-hidden max-lg:overflow-x-auto max-lg:scroll-px-(--ring-reach) max-lg:border-b md:px-3 lg:w-50 lg:flex-col lg:border-r lg:p-2"
          >
            {props.subpages}
          </nav>
        )}
        <PanelScroll>
          {/* At least as tall as the panel, so a form can reach its foot (PageForm). */}
          <div className="page-body flex min-h-full flex-col gap-4 pt-4 pb-(--page-foot) md:pt-6">{props.children}</div>
        </PanelScroll>
      </div>
    </Panel>
  )
}

/**
 * The panel a page is drawn in, on the canvas beside the sidebar; on a phone, the page itself.
 * The container its header's gutter is measured against (page-body).
 */
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section className="@container flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-page md:rounded-xl md:border md:border-line-faint md:bg-panel">
      {children}
    </section>
  )
}

/** Where a panel's content scrolls, a Page's or a SplitPage's: the container its gutter is measured against (page-body). */
export function PanelScroll({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea scrollRestoration className="@container min-w-0 flex-1">
      {children}
    </ScrollArea>
  )
}

/**
 * A page's header: its title, the state beside it and its actions in one row, at least 56px
 * tall, then a line. The title is whole, over as many lines as it takes; the actions go under
 * it where the row has no room for them.
 */
function PanelHeader(props: {
  title: string
  status?: React.ReactNode | undefined
  actions?: React.ReactNode | undefined
}) {
  return (
    <>
      {/* Inset by the gutter its content keeps (page-body). */}
      <header className="page-body flex min-h-14 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <div className="flex min-h-8 min-w-0 items-center gap-2.5">
          <h1 className="text-title leading-tight wrap-anywhere">{props.title}</h1>
          {props.status}
        </div>
        {props.actions && <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{props.actions}</div>}
      </header>
      <div aria-hidden="true" className="h-px shrink-0 bg-line" />
    </>
  )
}

/**
 * A sub-page in the list, as Laper's settings tabs (px-3 py-2, 12/16.5, 150ms): the one in view
 * in semibold ink, the rest in grey, each as wide as its name in semibold, so the one in view
 * moves none beside it. Lit under the pointer, the arrow kept over it.
 */
export function PageLink(props: PageLinkProps) {
  const { current = false, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: {
      'data-widest': rest.children,
      ...mergeProps<'a'>({ className: SUBPAGE_LINK }, currentPageProps(current), rest),
    },
  })
}

const SUBPAGE_LINK =
  'held-width-semibold block shrink-0 cursor-default rounded-lg px-3 py-2 text-caption leading-snug whitespace-nowrap text-ink-2 transition-colors duration-(--duration-fast) ease-standard not-aria-[current=page]:hover:bg-hover aria-[current=page]:font-semibold aria-[current=page]:text-ink'

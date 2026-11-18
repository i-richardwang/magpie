import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'

import { ScrollArea } from './scroll-area'

/** One of a page's sub-pages, listed under the page by what it is called. */
export interface Subpage {
  to: LinkProps['to'] & string
  label: string
}

/**
 * A page in the panel, as Laper's MainPageLayout: its title and actions in one row, at least
 * 56px tall (py-3 round its 32px pills), a line, and the content scrolling beneath, header
 * and content one column (page-body). Actions sit at the row's end; where they do not all fit
 * beside the title (a phone), they wrap onto lines of their own under it, still at the end,
 * so every one stays in view. A page with sub-pages sets their list in a 200px column on the
 * tray, as Laper's settings do; until the window is wide enough to spare the column, it runs
 * across the top (D7).
 */
export function Page(props: {
  title: string
  /** A mode the whole page is in, set beside the title. */
  tag?: React.ReactNode | undefined
  /** Header pills (md buttons, segments), wrapping under the title where they do not fit. */
  actions?: React.ReactNode | undefined
  subpages?: readonly Subpage[] | undefined
  children: React.ReactNode
}) {
  return (
    <Panel>
      <PanelHeader title={props.title} tag={props.tag} actions={props.actions} />
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {props.subpages && (
          <nav className="flex shrink-0 gap-1 border-line bg-tray px-1 py-2 max-lg:scroll-hidden max-lg:overflow-x-auto max-lg:border-b md:px-3 lg:w-50 lg:flex-col lg:border-r lg:p-2">
            {props.subpages.map(({ to, label }) => (
              <Link key={to} to={to} activeOptions={{ exact: true }} className={SUBPAGE_LINK}>
                {label}
              </Link>
            ))}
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

/** One panel of a SplitPage: its title, the pills acting on what it holds, and what it holds. */
interface Pane {
  title: string
  actions?: React.ReactNode | undefined
  children: React.ReactNode
}

/**
 * A page in two panels side by side, as Laper's Community: the main one, then a side one at
 * least 320px wide (2.5fr : 0.9fr, 8px apart), each with its own header, a lower one than a
 * Page's (43px, its line under it, as Laper's), and its own scroll.
 * What a panel holds runs to its edges and keeps the gutter itself (PaperGrid, PaneList,
 * PanelEmpty). Until the window is wide enough for both they are stacked, the side one under
 * the main one, each as tall as what it holds, and scroll as one page.
 */
export function SplitPage(props: { main: Pane; side: Pane }) {
  return (
    <ScrollArea scrollRestoration="own" className="flex-1">
      <div className="flex flex-col gap-2 lg:grid lg:h-full lg:grid-cols-[minmax(0,2.5fr)_minmax(320px,0.9fr)]">
        <SplitPanel pane={props.main} level={1} />
        <SplitPanel pane={props.side} level={2} />
      </div>
    </ScrollArea>
  )
}

/** A panel of a SplitPage: side by side, it scrolls by itself; stacked, it is as tall as what it holds. */
function SplitPanel({ pane, level }: { pane: Pane; level: 1 | 2 }) {
  return (
    <Panel className="max-lg:flex-none">
      <PanelHeader title={pane.title} actions={pane.actions} level={level} split />
      <PanelScroll>{pane.children}</PanelScroll>
    </Panel>
  )
}

/**
 * The panel a page is drawn in, on the canvas beside the sidebar; on a phone, the page itself.
 * The container its header's gutter is measured against (page-body).
 */
function Panel({ className = '', children }: { className?: string | undefined; children: React.ReactNode }) {
  return (
    <section
      className={`@container flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-page md:rounded-xl md:border md:border-line-faint md:bg-panel ${className}`}
    >
      {children}
    </section>
  )
}

/** Where a panel's content scrolls: the container its gutter is measured against (page-body). */
function PanelScroll({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea scrollRestoration="own" className="@container min-w-0 flex-1">
      {children}
    </ScrollArea>
  )
}

/**
 * A panel's header: its title and actions in one row, at least 56px tall, then a line. A
 * SplitPage's panel has Laper's lower one: one row 43px tall, the line its own foot, the
 * actions at its end.
 */
function PanelHeader(props: {
  title: string
  tag?: React.ReactNode | undefined
  actions?: React.ReactNode | undefined
  level?: 1 | 2 | undefined
  split?: boolean | undefined
}) {
  const Title = props.level === 2 ? 'h2' : 'h1'
  if (props.split) {
    return (
      <header className="page-body flex h-10.75 shrink-0 items-center justify-between gap-4 border-b border-line">
        <Title className="truncate text-title leading-none">{props.title}</Title>
        {props.actions && <div className="flex shrink-0 items-center gap-2">{props.actions}</div>}
      </header>
    )
  }
  return (
    <>
      {/* Inset by the gutter its content keeps (page-body). */}
      <header className="page-body flex min-h-14 shrink-0 flex-wrap items-center gap-x-4 gap-y-2 py-3">
        <div className="flex h-8 shrink-0 items-center gap-2.5">
          <Title className="text-title leading-none">{props.title}</Title>
          {props.tag}
        </div>
        {props.actions && <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{props.actions}</div>}
      </header>
      <div aria-hidden="true" className="h-px shrink-0 bg-line" />
    </>
  )
}

/**
 * A sub-page in the list, as Laper's settings tabs (px-3 py-2, 12/16.5, 150ms), the current
 * one in its project-settings style: a brand tint under brand text (D18). Lit under the
 * pointer, the arrow kept over it.
 */
const SUBPAGE_LINK =
  'flex shrink-0 cursor-default items-center rounded-lg px-3 py-2 text-caption leading-snug whitespace-nowrap text-ink-2 transition-all duration-(--duration-fast) ease-standard not-data-[status=active]:hover:bg-hover data-[status=active]:bg-brand-tint data-[status=active]:font-semibold data-[status=active]:text-brand'

/** What a SplitPage's panel says in place of what it does not have: one line where it would start, in the panel's gutter. */
export function PanelEmpty({ children }: { children: React.ReactNode }) {
  return <p className="page-body py-8 text-caption text-ink-2">{children}</p>
}

/**
 * How a page moves to what its own controls choose (a range, a filter): the address takes the
 * last one's place in the history, and the page stays where it is scrolled. Any other way to
 * an address opens a page, at its top.
 */
export const IN_PLACE = { replace: true, resetScroll: false } as const

import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { Children, useSyncExternalStore } from 'react'

import { Avatar } from './avatar'
import type { ControlWidth } from './form'
import { CONTROL_WIDTH } from './form'
import { SignOutIcon } from './icons'
import { Skeleton, staggered } from './motion'
import { ScrollArea } from './scroll-area'

// How the app and its content are laid out: the sidebar and the mobile bar the shell is
// built from, a page with its header and sub-pages, a tray holding a card, the rows in the
// card, and what is said when the card has nothing to hold. Everything is Laper's
// (MainPageLayout, its sidebar, its settings modal and its Section), deviations noted.

/* ------------------------------------------------------------------------------------------ */
/* Page                                                                                        */
/* ------------------------------------------------------------------------------------------ */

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
  tag?: React.ReactNode
  /** Header pills (md buttons, segments), wrapping under the title where they do not fit. */
  actions?: React.ReactNode
  subpages?: readonly Subpage[]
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
  actions?: React.ReactNode
  children: React.ReactNode
}

/**
 * A page in two panels side by side, as Laper's Community: the main one, then a side one at
 * least 320px wide (2.5fr : 0.9fr, 8px apart), each with its own header and its own scroll.
 * What a panel holds runs to its edges and keeps the gutter itself (PaperGrid, PaneList,
 * PanelEmpty). Until the window is wide enough for both they are stacked, the side one under
 * the main one, each as tall as what it holds, and scroll as one page.
 */
export function SplitPage(props: { main: Pane; side: Pane }) {
  return (
    <ScrollArea className="flex-1">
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
      <PanelHeader title={pane.title} actions={pane.actions} level={level} />
      <PanelScroll>{pane.children}</PanelScroll>
    </Panel>
  )
}

/**
 * The panel a page is drawn in, on the canvas beside the sidebar; on a phone, the page itself.
 * The container its header's gutter is measured against (page-body).
 */
function Panel({ className = '', children }: { className?: string; children: React.ReactNode }) {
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
  return <ScrollArea className="@container min-w-0 flex-1">{children}</ScrollArea>
}

/** A panel's header: its title and actions in one row, at least 56px tall, then a line. */
function PanelHeader(props: { title: string; tag?: React.ReactNode; actions?: React.ReactNode; level?: 1 | 2 }) {
  const Title = props.level === 2 ? 'h2' : 'h1'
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

/* ------------------------------------------------------------------------------------------ */
/* Sidebar                                                                                     */
/* ------------------------------------------------------------------------------------------ */

const SIDEBAR_KEY = 'quotapilot.sidebar'

/** Runs before the page paints, so a folded sidebar never opens and folds again (D14). */
export const SIDEBAR_SCRIPT = `try{if(localStorage.getItem('${SIDEBAR_KEY}')==='collapsed')document.documentElement.dataset.sidebar='collapsed'}catch(e){}`

function subscribeSidebar(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-sidebar'] })
  return () => observer.disconnect()
}
const sidebarCollapsed = () => document.documentElement.dataset.sidebar === 'collapsed'

function setSidebarCollapsed(collapsed: boolean) {
  const root = document.documentElement
  if (collapsed) root.dataset.sidebar = 'collapsed'
  else delete root.dataset.sidebar
  try {
    if (collapsed) localStorage.setItem(SIDEBAR_KEY, 'collapsed')
    else localStorage.removeItem(SIDEBAR_KEY)
  } catch {
    // Storage refused: it folds for this visit only.
  }
}

/**
 * The sidebar, Laper's: 240 wide on the canvas, folding to 72 over 300ms (its framer width
 * tween), with the logo row, the pages and the foot. Folded, only icons show. Desktop only.
 */
export function Sidebar(props: { logo: React.ReactNode; foot: React.ReactNode; children: React.ReactNode }) {
  const collapsed = useSyncExternalStore(subscribeSidebar, sidebarCollapsed, () => false)
  return (
    <aside className="flex w-60 shrink-0 flex-col overflow-hidden transition-[width] duration-(--duration-nav) ease-standard max-md:hidden collapsed:w-18">
      {/* Laper's LogoSection: h-14 pl-5.5 pr-3, the button on the row's end; folded, the button alone in the middle. */}
      <div className="relative flex h-14 shrink-0 items-center pr-3 pl-5.5 collapsed:justify-center collapsed:px-0">
        <span className="transition-opacity duration-(--duration-quick) collapsed:pointer-events-none collapsed:absolute collapsed:opacity-0">
          {props.logo}
        </span>
        <button
          type="button"
          aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
          aria-expanded={!collapsed}
          onClick={() => setSidebarCollapsed(!collapsed)}
          className="-mr-2 ml-auto flex shrink-0 cursor-pointer items-center justify-center rounded-lg p-2 text-ink-2 transition-colors duration-(--duration-quick) hover:bg-hover collapsed:m-0 collapsed:size-10 collapsed:p-0"
        >
          <SidebarGlyph className="size-4 collapsed:size-4.5" />
        </button>
      </div>
      <nav className="mt-1 flex flex-col gap-0.5 px-2">{props.children}</nav>
      <div className="mt-auto flex flex-col gap-3 px-4 pb-2 collapsed:items-center">{props.foot}</div>
    </aside>
  )
}

/**
 * A page in the sidebar, Laper's NavButton: 40 tall, the 18px icon in a 24px slot close to its
 * word (14/20), lit a little under the pointer and fully where one is, the arrow kept over
 * it. Under the pointer the icon gives way to a chevron. The icon is grey but where one is.
 */
export function NavLink(props: {
  to: LinkProps['to'] & string
  exact?: boolean
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Link
      to={props.to}
      activeOptions={{ exact: props.exact ?? false }}
      aria-label={typeof props.children === 'string' ? props.children : undefined}
      className="nav-item group/nav relative flex h-10 w-full shrink-0 cursor-default items-center gap-2 overflow-hidden rounded-xl pr-3 pl-2 text-title text-ink transition-all duration-(--duration-nav) ease-out not-data-[status=active]:hover:bg-selected-soft data-[status=active]:bg-selected collapsed:mx-auto collapsed:w-10 collapsed:justify-center collapsed:gap-0 collapsed:p-0"
    >
      <span className="relative size-6 shrink-0 text-ink-2 group-data-[status=active]/nav:text-ink">
        <span className="nav-icon absolute inset-0 flex items-center justify-center *:size-4.5">{props.icon}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="nav-chevron absolute inset-0 m-auto size-5.5"
        >
          <path
            pathLength={1}
            d="M9 18a30.6 30.6 0 0 0 5.817-5.49.8.8 0 0 0 0-1.02A30.6 30.6 0 0 0 9 6"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="min-w-0 flex-1 truncate leading-5 select-none collapsed:hidden">{props.children}</span>
    </Link>
  )
}

/**
 * The account card at the sidebar's foot, Laper's user card: a white card (rounded-2xl, edged,
 * lit along its top) with a 36px avatar, the name and a chevron that dips under the pointer.
 * Folded, the avatar alone at 40. It is the trigger of a Menu, so it takes the props the menu
 * gives it.
 */
export function AccountCard(
  props: Omit<React.ComponentProps<'button'>, 'className' | 'children'> & { name: string; avatar: React.ReactNode },
) {
  const { name, avatar, ...rest } = props
  return (
    <button
      type="button"
      {...rest}
      className="group/account flex w-full cursor-default items-center gap-2 rounded-2xl border border-line bg-card px-2.5 py-2 text-left shadow-rim collapsed:size-10 collapsed:justify-center collapsed:rounded-full collapsed:border-0 collapsed:bg-transparent collapsed:p-0 collapsed:shadow-none"
    >
      <Avatar size="card">{avatar}</Avatar>
      <span className="min-w-0 flex-1 truncate text-caption leading-5 font-medium text-ink collapsed:hidden">
        {name}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5 shrink-0 text-ink-2 transition-transform duration-(--duration-quick) group-hover/account:translate-y-0.5 collapsed:hidden"
      >
        <path d="M6 9a30.6 30.6 0 0 0 5.49 5.817c.3.244.72.244 1.02 0A30.6 30.6 0 0 0 18 9" />
      </svg>
    </button>
  )
}

/** Laper's sidebar-default glyph (cw): a panel with its left column, on the sidebar's toggle. */
function SidebarGlyph({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 20.989C9.577 21 10.236 21 11 21h2c2.8 0 4.2 0 5.27-.545a5 5 0 0 0 2.185-2.185C21 17.2 21 15.8 21 13v-2c0-2.8 0-4.2-.545-5.27a5 5 0 0 0-2.185-2.185C17.2 3 15.8 3 13 3h-2c-.764 0-1.423 0-2 .011M9 20.99c-1.54-.03-2.492-.138-3.27-.534a5 5 0 0 1-2.185-2.185C3 17.2 3 15.8 3 13v-2c0-2.8 0-4.2.545-5.27A5 5 0 0 1 5.73 3.545c.778-.396 1.73-.504 3.27-.534M9 20.99V3.011" />
    </svg>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Mobile bar and menu                                                                         */
/* ------------------------------------------------------------------------------------------ */

/**
 * The bar a narrow screen's page sits under, as Laper's is: the logo and the menu's button,
 * on the page's own surface, which on a phone has no panel drawn on it. The drawer draws it
 * again on top, its button turned to a close (D7).
 */
export function MobileBar(props: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={`flex h-14 shrink-0 items-center gap-3 border-b border-line-soft bg-page px-4 ${props.className ?? ''}`}
    >
      {props.children}
    </div>
  )
}

/** The bar's button, 44px across so a thumb finds it, its glyph on the bar's edge; as Laper's, nothing lights under the pointer. */
export function BarButton(props: Omit<React.ComponentProps<'button'>, 'className'>) {
  return (
    <button
      type="button"
      {...props}
      className="-mr-2 ml-auto flex size-11 items-center justify-center rounded-xs text-ink"
    />
  )
}

const DRAWER_ROW =
  'group flex w-full cursor-default items-center gap-3 rounded-lg px-4 text-left text-ink transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft'

/** A page in the drawer, as Laper's are: a row a thumb can take, large, its icon grey until it is the page one is on. */
export function DrawerLink(props: {
  to: LinkProps['to'] & string
  exact?: boolean
  icon: React.ReactNode
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Link
      to={props.to}
      activeOptions={{ exact: props.exact ?? false }}
      onClick={props.onClick}
      className={`${DRAWER_ROW} py-3.75 text-body data-[status=active]:bg-tray data-[status=active]:font-medium`}
    >
      <span className="flex shrink-0 text-ink-2 group-data-[status=active]:text-ink *:size-5.5">{props.icon}</span>
      {props.children}
    </Link>
  )
}

/** A page the account's menu leads to, in a quieter row at the drawer's foot, a step smaller than the pages. */
export function DrawerFootLink(props: {
  to: LinkProps['to'] & string
  icon: React.ReactNode
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Link to={props.to} onClick={props.onClick} className={`${DRAWER_ROW} py-2.75 text-caption`}>
      <span className="flex shrink-0 text-ink-2 *:size-5">{props.icon}</span>
      {props.children}
    </Link>
  )
}

/**
 * Who is signed in, closing the drawer, as Laper's account row: under a faint line, their 40px
 * avatar and name, and at the end, given `onSignOut`, a bare 44px button that signs them out,
 * its 20px glyph grey, lit under the pointer as the rows are.
 */
export function DrawerAccount(props: { name: string; avatar: React.ReactNode; onSignOut?: () => void }) {
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-line-ghost px-1 pt-3">
      <Avatar size="lg">{props.avatar}</Avatar>
      <span className="min-w-0 flex-1 truncate text-caption font-medium text-ink">{props.name}</span>
      {props.onSignOut && (
        <button
          type="button"
          aria-label="退出登录"
          title="退出登录"
          onClick={props.onSignOut}
          className="flex size-11 shrink-0 cursor-default items-center justify-center rounded-lg text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft"
        >
          <SignOutIcon className="size-5" />
        </button>
      )}
    </div>
  )
}

/** The drawer's foot, over the phone's home indicator. */
export function DrawerFoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-auto flex flex-col border-t border-line-soft px-3 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Section, card, rows                                                                         */
/* ------------------------------------------------------------------------------------------ */

/** The card a tray holds its content in. */
export const CARD = 'rounded-2xl bg-page shadow-card'

/** How a Section's card holds what it is given: rows edge to edge, a figure inset p-6 (Laper's settings-row rhythm), or a Table, which draws its own card. */
const SECTION_CONTENT = { rows: CARD, figure: `${CARD} p-6`, table: '' }

/**
 * The one container content is grouped in, on a page or in a dialog: a tray pressed
 * into what holds it, with a title and its actions above a card with the content.
 */
export function Section(props: {
  /** What the group is; a skeleton while that is still to be read, as Laper's settings groups load. */
  title: React.ReactNode
  /** A line under the title on what the card holds now, as Laper's settings groups have. */
  description?: React.ReactNode
  /** Controls that act on the whole section, set against the title: sm (28px) buttons and segments, as Laper's are. */
  action?: React.ReactNode
  /** danger for what cannot be undone, titled in red as Laper's Danger Zone is. */
  tone?: 'danger'
  /** What the card holds: rows (RowList) unless said, a figure or a chart, or a Table. */
  content?: keyof typeof SECTION_CONTENT
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col rounded-2xl bg-tray p-1 shadow-inset">
      {/* Inset as far as the rows of the card, so the title and the content share one edge. */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className={`text-caption font-medium ${props.tone === 'danger' ? 'text-danger-fg' : ''}`}>
            {props.title}
          </h2>
          {props.description && <p className="text-caption leading-snug text-ink-2">{props.description}</p>}
        </div>
        {props.action && <div className="flex shrink-0 items-center gap-2">{props.action}</div>}
      </header>
      {/*
        A container: what is in the card lays itself out by the card's width, not the window's,
        so it fits beside the sidebar, beside a page's list of sub-pages and in a dialog alike.
        It fills the tray, so trays side by side in a grid end on one line.
      */}
      <div className={`@container flex-1 ${SECTION_CONTENT[props.content ?? 'rows']}`}>{props.children}</div>
    </section>
  )
}

/**
 * The rows of a list in a card, a line between each two and none after the last, as
 * Laper's lists draw them. With no rows it says `empty` where they would start, or, given
 * nothing to say, is not drawn.
 */
export function RowList(props: { ordered?: boolean; empty?: React.ReactNode; children: React.ReactNode }) {
  if (Children.toArray(props.children).length === 0)
    return props.empty ? <SectionEmpty>{props.empty}</SectionEmpty> : null
  const List = props.ordered ? 'ol' : 'ul'
  return <List className="divide-y divide-line">{props.children}</List>
}

/** How a Row lays itself out: by `className`, or, given a control, as a name with the control beside it. */
interface RowLayout {
  className?: string
  /** A control acting on the row, such as a select: beside the row's name at a SettingRow's width, under it on a phone's card. */
  control?: React.ReactNode
  /** The control's width; a text field's unless said. */
  width?: ControlWidth
}

/**
 * A list while its rows load: `rows` of them, each laid out as a Row is (`rowClassName`, a
 * control) and holding the skeletons in `children`, hidden from assistive technology.
 */
export function RowListSkeleton(
  props: Omit<RowLayout, 'className'> & { rows: number; rowClassName?: string; children: React.ReactNode },
) {
  const { rows, rowClassName, control, width, children } = props
  return (
    <ul aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <Row key={index} index={index} className={rowClassName} control={control} width={width}>
          {children}
        </Row>
      ))}
    </ul>
  )
}

/**
 * What a row of data does, in a list or a table, as Laper's data rows do: it rises into
 * place, and is lit under the pointer or while a control in it has the keyboard.
 */
export const DATA_ROW =
  'rise transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft has-focus-visible:bg-hover-soft'

/** A Row's name and its control: side by side, centred, whenever the card has room for both (@sm, as a SettingRow), stacked on a phone's. */
const CONTROL_ROW = 'flex flex-col gap-2 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-6'

/**
 * One entry of a RowList: inset as far as the card's header, 12px as Laper's list rows, and
 * rising `index` beats after the first. With a `control`, `children` are its name.
 */
export function Row(props: RowLayout & { index: number; children: React.ReactNode }) {
  const { index, className = '', control, width = 'input', children } = props
  return (
    <li
      style={staggered(index)}
      className={`${DATA_ROW} relative px-6 py-4 text-caption ${control ? CONTROL_ROW : ''} ${className}`}
    >
      {children}
      {control && <div className={`min-w-0 ${CONTROL_WIDTH[width].beside}`}>{control}</div>}
    </li>
  )
}

/** The way into what a row opens: a button whose hit area is stretched over the whole Row, which lights while it has the keyboard. */
export function RowButton(props: { onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={`cursor-default text-left outline-none after:absolute after:inset-0 ${props.className ?? ''}`}
    >
      {props.children}
    </button>
  )
}

/** What a card shows in place of what it does not have: one line where it would start, as Laper's settings say it. */
export function SectionEmpty({ children }: { children: React.ReactNode }) {
  return <p className="px-6 py-8 text-caption text-ink-2">{children}</p>
}

/* ------------------------------------------------------------------------------------------ */
/* Papers and panes                                                                            */
/* ------------------------------------------------------------------------------------------ */

/**
 * A panel's papers side by side, as Laper's script, novel and community lists lay out their
 * cards: a paper's width each, as many to a line as fit, 16px apart and 24px from md, centred
 * on a phone and from the start beyond it, in the panel's gutter.
 */
export function PaperGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-body grid grid-cols-[repeat(auto-fill,var(--container-paper))] justify-center gap-4 pt-4 pb-(--page-foot) md:justify-start md:gap-6 md:pt-6">
      {children}
    </div>
  )
}

/**
 * One card of a PaperGrid, as Laper's script card: a sheet a paper's width (--container-paper)
 * and at least as tall as A4 is to it, on two sheets tilted under it (-1.5° and 0.8°). Its
 * title (14px, two lines at most), a quiet line under it (one line, cut short at its end),
 * then what it holds; it grows past A4 when what it holds is longer. It is wider than Laper's
 * and has no binding down its left edge, as an account and its meters need the width on one
 * line (D26); it opens nothing, so it stays still under the pointer (D24).
 */
export function Paper(props: {
  title: React.ReactNode
  description?: React.ReactNode
  index: number
  children: React.ReactNode
}) {
  return (
    <article
      style={staggered(props.index)}
      className="rise relative flex min-h-[calc(var(--container-paper)*1.41421)] w-paper flex-col"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -rotate-[1.5deg] rounded-sm border border-line bg-card shadow-sm"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rotate-[0.8deg] rounded-sm border border-line bg-card shadow-sm"
      />
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-sm border border-line bg-card p-4">
        <h3 className="line-clamp-2 text-title leading-snug font-semibold">{props.title}</h3>
        {props.description && (
          <p className="mt-1 truncate text-caption leading-relaxed text-ink-2">{props.description}</p>
        )}
        <div className="mt-4 flex flex-1 flex-col">{props.children}</div>
      </div>
    </article>
  )
}

/** A Paper while what it holds is read: its title, its line and its content held. */
export function PaperSkeleton({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="contents">
      <Paper index={index} title={<Skeleton className="w-24" />} description={<Skeleton className="w-16" />}>
        {children}
      </Paper>
    </div>
  )
}

/**
 * What a Paper holds when it has nothing to show: in what is left of the paper, centred, a
 * grey line saying what is wrong, and under it the action that leads to where it is put right.
 */
export function PaperUnavailable({ status, action }: { status: React.ReactNode; action: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <p className="text-caption text-ink-2">{status}</p>
      {action}
    </div>
  )
}

/** The items of a side panel, as Laper's leaderboard: one under another, a faint line under each. */
export function PaneList({ children }: { children: React.ReactNode }) {
  return <ul>{children}</ul>
}

/**
 * An item of a PaneList, as a leaderboard entry: py-4, its name (14px semibold), then what it
 * holds. Laper's entries start with a rank and an avatar 12px in, with a quiet line under the
 * name; these have neither, so they keep the panel's gutter and line up with its title, and
 * the quiet line sits at the end of the name's, so an entry is no taller than what it holds (D25).
 */
export function PaneItem(props: {
  title: React.ReactNode
  description?: React.ReactNode
  index: number
  children?: React.ReactNode
}) {
  return (
    <li style={staggered(props.index)} className={`${DATA_ROW} page-body border-b border-line-soft py-4`}>
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <p className="truncate text-title leading-tight font-semibold">{props.title}</p>
        {props.description && <p className="min-w-0 truncate text-caption text-ink-2">{props.description}</p>}
      </div>
      {props.children && <div className="mt-3">{props.children}</div>}
    </li>
  )
}

/** What a PaneItem holds when it has nothing to show: where its reading would be, a grey line saying what is wrong, and at its end the action that leads to where it is put right. */
export function PaneUnavailable({ status, action }: { status: React.ReactNode; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-caption text-ink-2">{status}</p>
      {action}
    </div>
  )
}

/** What a SplitPage's panel says in place of what it does not have: one line where it would start, in the panel's gutter. */
export function PanelEmpty({ children }: { children: React.ReactNode }) {
  return <p className="page-body py-8 text-caption text-ink-2">{children}</p>
}

import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { ChevronDown, Menu as MenuGlyph, PanelLeft, Search, X } from 'lucide-react'
import { useId } from 'react'

import { currentPageProps } from '../contract/current'
import { keyShortcuts } from '../contract/kbd'
import { useLabels } from '../contract/labels'
import type { PanelBounds } from '../contract/resize-edge'
import type {
  AppShellProps,
  NavButtonProps,
  NavLinkProps,
  SidebarAccountProps,
  SidebarProps,
  SidebarSearchProps,
} from '../contract/shell'
import { SEARCH_KEYS, useSkipLink } from '../contract/shell'
import {
  SIDEBAR_FOLD_KEYS,
  SIDEBAR_PLACE,
  setSidebarCollapsed,
  setSidebarWidth,
  useSidebarCollapsed,
  useSidebarFoldKey,
  useSidebarMenuChange,
  useSidebarPanel,
  useSidebarPlace,
  useSidebarPress,
  useSidebarWidth,
} from '../contract/sidebar'
import { TruncateRoot } from '../contract/truncate'
import { Avatar } from './avatar'
import { Kbd } from './kbd'
import { Menu, MenuHeader } from './menu'
import { ResizeEdge } from './resize-edge'
import { TICKET, TICKET_BAND, TICKET_HEAD, TICKET_LOWER, TICKET_TITLE, TICKET_TOOL, TicketTear } from './ticket'
import { TOOLTIP_DELAYS, Tooltip, TooltipCard } from './tooltip'
import { Truncate } from './truncate'

// The frame of an app, drawn by styles/laper2/components/shell.css as Laper's app frame: the
// grained desk, the sidebar on it as a ticket (its head band holding the logo, the perforation
// under it level with the page header's rule, the places on its lower part and who is signed in
// at its foot), and beside it the page, which draws its own card (page.css). The sidebar folds
// to Laper's icon rail, its places 36px keys, from the button at the end of its band; it is made
// wider or narrower by Laper's resize handle in the gap beside it, and folds and opens from the
// keyboard with Mod+[. Where the window is too narrow for it beside the page, a bar on the desk
// opens the same ticket as a panel from the left edge.

/** How wide the sidebar may be made, and how wide it is until it is made otherwise: Laper's sidebars run from 208 to 324. */
const WIDTH: PanelBounds = { min: 208, max: 324, initial: 224 }

/** The window too narrow for the sidebar beside the page: below Laper's `md`, as the stylesheet's breakpoint says it. */
const NARROW = '(width < 768px)'

/** The frame: the sidebar beside the page on the desk, or the bar over it on a narrow window. */
export function AppShell(props: AppShellProps) {
  const { sidebar, children, className } = props
  const labels = useLabels()
  const skip = useSkipLink()
  return (
    <div className={clsx('laper2-shell', className)}>
      <a {...skip.link} className="laper2-shell-skip">
        {labels.skipToContent}
      </a>
      {sidebar}
      <main {...skip.main} className="laper2-shell-main">
        {children}
      </main>
    </div>
  )
}

/**
 * The button at the end of the band that folds the sidebar to its rail, as Laper's ticket tool
 * folds its sidebar; folded, it is the rail's head key that opens it again, as Laper's rail
 * swaps its logo for that key. It is one button either way, so the focus stays on it.
 */
function FoldButton() {
  const labels = useLabels()
  const folded = useSidebarCollapsed()
  const label = folded ? labels.expandSidebar : labels.collapseSidebar
  return (
    <Tooltip content={label} keys={SIDEBAR_FOLD_KEYS} side={folded ? 'right' : 'bottom'}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={!folded}
        onClick={() => setSidebarCollapsed(!folded)}
        className={clsx(TICKET_TOOL, 'laper2-sidebar-toggle')}
      >
        <PanelLeft aria-hidden="true" />
      </button>
    </Tooltip>
  )
}

/** The edge the sidebar is made wider or narrower by: Laper's resize handle, in the gap beside it. */
function SidebarEdge({ nav }: { nav: string }) {
  const labels = useLabels()
  return (
    <ResizeEdge
      label={labels.resizePanel(labels.navigation)}
      controls={nav}
      made={useSidebarWidth()}
      bounds={WIDTH}
      grows="end"
      onResize={setSidebarWidth}
      className="laper2-sidebar-edge"
    />
  )
}

/**
 * What the ticket holds, in the column and in the panel alike: the head band with the logo and
 * the tool at its end (folding the column, closing the panel), the perforation, then on the
 * lower part the search, the places, scrolling, the foot's rows kept to the bottom, and who is
 * signed in.
 */
function SidebarContent(props: SidebarProps & { tool: React.ReactNode }) {
  const { logo, search, foot, account, children, tool } = props
  return (
    <>
      <div className={clsx(TICKET_HEAD, 'laper2-sidebar-head')}>
        <div className={clsx(TICKET_BAND, 'laper2-sidebar-band')}>
          <span className={clsx(TICKET_TITLE, 'laper2-sidebar-logo')}>{logo}</span>
          {tool}
        </div>
      </div>
      <TicketTear />
      <div className={TICKET_LOWER}>
        {search && <div className="laper2-sidebar-search-slot">{search}</div>}
        <div className="laper2-sidebar-body">
          <div className="laper2-sidebar-places">{children}</div>
          {foot && <div className="laper2-sidebar-foot">{foot}</div>}
        </div>
        {account && <div className="laper2-sidebar-account-slot">{account}</div>}
      </div>
    </>
  )
}

/**
 * The sidebar: the ticket beside the page, folding to the rail, and, on a narrow window, the
 * bar on the desk and the panel it opens. Both are always drawn and the stylesheet shows the one
 * the window has room for. The column's rows close nothing; the panel's close it as they are
 * pressed.
 */
export function Sidebar(props: SidebarProps) {
  const labels = useLabels()
  const folded = useSidebarCollapsed()
  const navId = useId()
  const { root, popup, place } = useSidebarPanel(NARROW)
  useSidebarFoldKey(NARROW)

  return (
    <>
      <div className="laper2-sidebar">
        <nav id={navId} aria-label={labels.navigation} className={clsx(TICKET, 'laper2-sidebar-column')}>
          <SidebarContent {...props} tool={<FoldButton />} />
        </nav>
        {!folded && <SidebarEdge nav={navId} />}
      </div>
      <BaseDrawer.Root {...root} swipeDirection="left">
        <header className="laper2-sidebar-bar">
          <BaseDrawer.Trigger
            aria-label={labels.menu}
            render={<button type="button" className={clsx(TICKET_TOOL, 'laper2-sidebar-menu')} />}
          >
            <MenuGlyph aria-hidden="true" />
          </BaseDrawer.Trigger>
          <span className="laper2-sidebar-bar-logo">{props.logo}</span>
        </header>
        <BaseDrawer.Portal>
          <BaseDrawer.Backdrop className="laper2-overlay-backdrop" />
          <BaseDrawer.Viewport className="laper2-overlay-viewport">
            <BaseDrawer.Popup {...popup} className={clsx('laper2-overlay-edge', TICKET, 'laper2-sidebar-panel')}>
              <BaseDrawer.Title className="sr-only">{labels.navigation}</BaseDrawer.Title>
              <SIDEBAR_PLACE value={place}>
                <SidebarContent
                  {...props}
                  tool={
                    <BaseDrawer.Close
                      aria-label={labels.close}
                      render={<button type="button" className={TICKET_TOOL} />}
                    >
                      <X aria-hidden="true" />
                    </BaseDrawer.Close>
                  }
                />
              </SIDEBAR_PLACE>
            </BaseDrawer.Popup>
          </BaseDrawer.Viewport>
        </BaseDrawer.Portal>
      </BaseDrawer.Root>
    </>
  )
}

/**
 * What a row of the sidebar shows its words whole from: while they are cut where the ticket
 * ends, over them, as every cut words are shown; on the folded rail, where its words are out of
 * sight, beside its key on the right, as Laper's rail names its keys. What opens a menu from the
 * row (the account's) hands its props on through it.
 */
function RowTrigger({ children, ...opener }: { children: React.ReactElement } & React.HTMLAttributes<HTMLElement>) {
  const { place } = useSidebarPlace()
  const folded = useSidebarCollapsed() && place === 'column'
  return (
    <TruncateRoot
      {...TOOLTIP_DELAYS}
      {...opener}
      card={(words, anchor) => (
        <TooltipCard side={folded ? 'right' : 'top'} anchor={folded ? undefined : anchor}>
          {words.join(' ')}
        </TooltipCard>
      )}
    >
      {children}
    </TruncateRoot>
  )
}

/** A row's 16px icon, and its words, cut short with an ellipsis where the ticket ends and shown whole from the row. */
function RowContent({ icon, children }: { icon: React.ReactNode; children: string }) {
  return (
    <>
      <span aria-hidden="true" className="laper2-sidebar-key-mark laper2-sidebar-row-icon">
        {icon}
      </span>
      <span className="laper2-sidebar-key-label">
        <Truncate>{children}</Truncate>
      </span>
    </>
  )
}

/**
 * A place in the sidebar, as Laper's app nav rows: 32px, 24px round, its words at 82% of the ink
 * and its icon at 65%; under the pointer the ticket's tint at 72%, and the place one is on
 * raised on a plaque, in the full ink at 500. Folded, a 36px key of the rail.
 */
export function NavLink(props: NavLinkProps) {
  const { icon, children, current, render, onClick, ...rest } = props
  const press = useSidebarPress(onClick)
  const place = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: 'laper2-sidebar-row',
        children: <RowContent icon={icon}>{children}</RowContent>,
      },
      currentPageProps(current),
      rest,
      { onClick: press },
    ),
  })
  return <RowTrigger>{place}</RowTrigger>
}

/** A row that acts rather than goes somewhere: a NavLink's row, as a button. */
export function NavButton(props: NavButtonProps) {
  const { icon, children, onClick, type = 'button', ...rest } = props
  const press = useSidebarPress(onClick)
  return (
    <RowTrigger>
      <button {...rest} type={type} onClick={press} className="laper2-sidebar-row">
        <RowContent icon={icon}>{children}</RowContent>
      </button>
    </RowTrigger>
  )
}

/**
 * The way into the app's search, as Laper's header search: a sunken well with the glass and
 * what it searches in the secondary ink, and at its end the keys that open it from anywhere, on
 * one cap. Folded, a key of the rail with the glass.
 */
export function SidebarSearch(props: SidebarSearchProps) {
  const { label, onClick, type = 'button', ...rest } = props
  const press = useSidebarPress(onClick)
  return (
    <RowTrigger>
      <button
        {...rest}
        type={type}
        aria-keyshortcuts={keyShortcuts(SEARCH_KEYS)}
        onClick={press}
        className="laper2-sidebar-search"
      >
        <span aria-hidden="true" className="laper2-sidebar-key-mark laper2-sidebar-search-glass">
          <Search />
        </span>
        <span className="laper2-sidebar-key-label">
          <Truncate>{label}</Truncate>
          <span aria-hidden="true" className="laper2-sidebar-search-keys">
            <Kbd keys={SEARCH_KEYS} compact />
          </span>
        </span>
      </button>
    </RowTrigger>
  )
}

/**
 * Who is signed in, at the ticket's foot, as Laper's account plaque: a raised plaque, 24px round,
 * their 32px avatar beside their name over the line on the account in mono, and a chevron that
 * dips under the pointer and turns while the menu is open, which opens above it. Folded, the
 * avatar alone, a key of the rail. A name or a line too long for the plaque is cut, and shown
 * whole from it. Its menu is Laper's account menu, headed by who they are.
 */
export function SidebarAccount(props: SidebarAccountProps) {
  const { name, avatar, detail, children } = props
  const onOpenChange = useSidebarMenuChange()
  return (
    <Menu
      kind="account"
      side="top"
      align="start"
      onOpenChange={onOpenChange}
      trigger={
        <RowTrigger>
          <button type="button" className="laper2-sidebar-account">
            <span className="laper2-sidebar-key-mark">
              <Avatar name={name}>{avatar}</Avatar>
            </span>
            <span className="laper2-sidebar-key-label">
              <span className="laper2-sidebar-account-words">
                <span className="laper2-sidebar-account-name">
                  <Truncate>{name}</Truncate>
                </span>
                {detail && (
                  <span className="laper2-sidebar-account-detail">
                    <Truncate>{detail}</Truncate>
                  </span>
                )}
              </span>
              <ChevronDown aria-hidden="true" className="laper2-sidebar-account-chevron" />
            </span>
          </button>
        </RowTrigger>
      }
    >
      <MenuHeader name={name} avatar={avatar} />
      {children}
    </Menu>
  )
}

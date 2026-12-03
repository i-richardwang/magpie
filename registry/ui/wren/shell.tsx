import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { ChevronDown, Menu as MenuGlyph, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import { createContext, use, useCallback, useEffect, useId, useRef, useState } from 'react'

import { currentPageProps } from '../contract/current'
import { useHandFocus } from '../contract/focus'
import { keyShortcuts, shortcutHeard, typedAt } from '../contract/kbd'
import { useLabels } from '../contract/labels'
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
  SIDEBAR_PLACE,
  setSidebarCollapsed,
  setSidebarWidth,
  useSidebarCollapsed,
  useSidebarMenuChange,
  useSidebarPanel,
  useSidebarPress,
  useSidebarWidth,
} from '../contract/sidebar'
import { Avatar } from './avatar'
import { Menu, MenuSeparator } from './menu'
import type { PanelBounds } from './resize-edge'
import { ResizeEdge } from './resize-edge'
import { Tooltip } from './tooltip'
import { Truncate, TruncateTrigger } from './truncate'

// The frame of an app, drawn by styles/wren/components/shell.css: the sidebar on the canvas,
// its places in rows, and beside it the page in a card inset from the window's edges. The
// sidebar folds out of sight, sliding behind its own edge, and opens again from a button at the
// top left of the card; it is made wider or narrower by dragging that edge, and folds and
// opens from the keyboard with Mod+[. Where the window is too narrow for it beside the page, a
// bar over the page opens the same sidebar as a panel from the left edge.

/** How wide the sidebar may be made, and how wide it is until it is made otherwise. */
const WIDTH: PanelBounds = { min: 240, max: 400, initial: 280 }

/** The window too narrow for the sidebar beside the page, as the stylesheet's breakpoint says it. */
const NARROW = '(width < 992px)'

/**
 * Folds the sidebar or opens it on Mod+[, wherever the focus is but in a field, while the sidebar
 * is beside the page, as a page's shortcut is heard (`shortcutHeard`). The key is the one in
 * that place on the keyboard, whatever it types, so a layout that types `[` with another key
 * held reaches it too.
 */
function onFoldKey(event: KeyboardEvent) {
  if (event.code !== 'BracketLeft' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
  if (event.repeat || typedAt(event.target) || !shortcutHeard(event, false) || window.matchMedia(NARROW).matches) return
  event.preventDefault()
  setSidebarCollapsed(document.documentElement.dataset.sidebar !== 'collapsed')
}

/**
 * How many sidebars are drawn: the one listener for Mod+[ is on the document while any is, so
 * two sidebars on a page (examples side by side) fold once between them, not twice.
 */
let listening = 0

function useFoldKey() {
  useEffect(() => {
    if (listening++ === 0) document.addEventListener('keydown', onFoldKey)
    return () => {
      if (--listening === 0) document.removeEventListener('keydown', onFoldKey)
    }
  }, [])
}

/** The keys that fold it and open it again. */
const FOLD_KEYS = ['mod', '['] as const

/**
 * The square icon button the frame's controls are drawn as, 28px with a 16px glyph, faint until
 * the pointer is over it; its name and the keys that do the same are in a tooltip under it.
 */
function FrameButton(
  props: Omit<React.ComponentProps<'button'>, 'className' | 'children'> & {
    label: string
    glyph: React.ReactNode
    className?: string | undefined
  },
) {
  const { label, glyph, className, ...rest } = props
  return (
    <Tooltip content={label} keys={FOLD_KEYS} side="bottom">
      <button type="button" aria-label={label} {...rest} className={clsx('wren-shell-icon', className)}>
        {glyph}
      </button>
    </Tooltip>
  )
}

/**
 * The button that folds the sidebar, which the frame holds: it and the button that opens the
 * sidebar again stand in for each other, each there while the other is out of reach, and the
 * focus one held as it went passes to the other.
 */
const FOLD_BUTTON = createContext<React.RefObject<HTMLButtonElement | null> | null>(null)

/** The button that folds the sidebar, at the end of its first row; shown while the pointer or the keyboard's focus is in the sidebar. */
function FoldButton() {
  const labels = useLabels()
  return (
    <FrameButton
      ref={use(FOLD_BUTTON)}
      label={labels.collapseSidebar}
      aria-expanded
      glyph={<PanelLeftClose aria-hidden="true" />}
      onClick={() => setSidebarCollapsed(true)}
      className="wren-sidebar-fold"
    />
  )
}

/**
 * The frame: the sidebar beside the page's card, and the bar over it on a narrow window. While
 * the sidebar is folded, the button that opens it stands in the card's top left corner, where
 * the page's header leaves room for it. The focus the folded sidebar held passes to that button,
 * and back to the button that folds it as the sidebar opens from there.
 */
export function AppShell(props: AppShellProps) {
  const { sidebar, children, className } = props
  const labels = useLabels()
  const skip = useSkipLink()
  const folded = useSidebarCollapsed()
  const foldButton = useRef<HTMLButtonElement>(null)
  const handToFold = useHandFocus(foldButton)
  const openButton = useCallback(
    (button: HTMLButtonElement | null) => {
      if (!button) return
      // The sidebar has just been made out of reach (inert): the focus it held comes here.
      if (button.ownerDocument.activeElement?.closest('[inert]')) button.focus()
      // The sidebar, before this button in the frame, is in reach again by the time it leaves.
      return handToFold(button)
    },
    [handToFold],
  )
  return (
    <div className={clsx('wren-shell', className)}>
      <a {...skip.link} className="wren-shell-skip">
        {labels.skipToContent}
      </a>
      <FOLD_BUTTON value={foldButton}>{sidebar}</FOLD_BUTTON>
      <div className="wren-shell-page">
        {folded && (
          <FrameButton
            ref={openButton}
            label={labels.expandSidebar}
            aria-expanded={false}
            glyph={<PanelLeftOpen aria-hidden="true" />}
            onClick={() => setSidebarCollapsed(false)}
            className="wren-shell-open"
          />
        )}
        <main {...skip.main} className="wren-shell-main">
          {children}
        </main>
      </div>
    </div>
  )
}

/**
 * The edge the sidebar is made wider or narrower by, 16px across the seam: drawn as nothing, it
 * shows only the pointer that drags it, and the focus ring.
 */
function SidebarEdge({ nav, onResizing }: { nav: string; onResizing: (resizing: boolean) => void }) {
  const labels = useLabels()
  return (
    <ResizeEdge
      label={labels.resizePanel(labels.navigation)}
      controls={nav}
      made={useSidebarWidth()}
      bounds={WIDTH}
      grows="end"
      onResize={setSidebarWidth}
      onResizing={onResizing}
      className="wren-sidebar-handle"
    />
  )
}

/**
 * What the sidebar holds, in the column and in the panel alike: a first row with who is signed
 * in (or the logo, where no one is) and the button at its end (folding the column, closing the
 * panel), the search, then the places, scrolling, with the foot's rows kept to the bottom.
 */
function SidebarContent(props: SidebarProps & { end: React.ReactNode }) {
  const { logo, search, foot, account, children, end } = props
  return (
    <>
      <div className="wren-sidebar-header">
        <div className="wren-sidebar-identity">{account ?? <span className="wren-sidebar-logo">{logo}</span>}</div>
        {end}
      </div>
      {search && <div className="wren-sidebar-top">{search}</div>}
      <div className="wren-sidebar-body">
        {children}
        {foot && <div className="wren-sidebar-foot">{foot}</div>}
      </div>
    </>
  )
}

/**
 * The sidebar: the column beside the page, and, on a narrow window, the bar over the page and
 * the panel it opens. Both are always drawn and the stylesheet shows the one the window has
 * room for. The column's rows close nothing; the panel's close it as they are pressed.
 */
export function Sidebar(props: SidebarProps) {
  const labels = useLabels()
  const folded = useSidebarCollapsed()
  const navId = useId()
  const [resizing, setResizing] = useState(false)
  const { root, popup, place } = useSidebarPanel(NARROW)
  useFoldKey()

  return (
    <>
      <div className="wren-sidebar" data-resizing={resizing || undefined}>
        <div className="wren-sidebar-clip">
          <nav
            id={navId}
            aria-label={labels.navigation}
            inert={folded}
            aria-hidden={folded || undefined}
            className="wren-sidebar-column"
          >
            <SidebarContent {...props} end={<FoldButton />} />
          </nav>
        </div>
        {!folded && <SidebarEdge nav={navId} onResizing={setResizing} />}
      </div>
      <BaseDrawer.Root {...root} swipeDirection="left">
        <header className="wren-sidebar-bar">
          <BaseDrawer.Trigger
            aria-label={labels.menu}
            render={<button type="button" className="wren-shell-icon wren-sidebar-menu" />}
          >
            <MenuGlyph aria-hidden="true" />
          </BaseDrawer.Trigger>
          <span className="wren-sidebar-bar-logo">{props.logo}</span>
        </header>
        <BaseDrawer.Portal>
          <BaseDrawer.Backdrop className="wren-overlay-edge-backdrop" />
          <BaseDrawer.Viewport className="wren-overlay-edge-viewport">
            <BaseDrawer.Popup {...popup} className="wren-overlay-edge wren-sidebar-panel">
              <BaseDrawer.Title className="sr-only">{labels.navigation}</BaseDrawer.Title>
              <SIDEBAR_PLACE value={place}>
                <SidebarContent
                  {...props}
                  end={
                    <BaseDrawer.Close
                      aria-label={labels.close}
                      render={<button type="button" className="wren-shell-icon" />}
                    >
                      <PanelLeftClose aria-hidden="true" />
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

/** A row's icon, in its 28px box, and its words, cut short with an ellipsis where the sidebar ends and shown whole from the row. */
function RowContent({ icon, children }: { icon: React.ReactNode; children: string }) {
  return (
    <>
      <span aria-hidden="true" className="wren-sidebar-row-icon">
        {icon}
      </span>
      <span className="wren-sidebar-row-label">
        <Truncate>{children}</Truncate>
      </span>
    </>
  )
}

/**
 * A place in the sidebar: a 36px row, its icon faint and its words secondary, lit under the
 * pointer, and filled, in the ink, where one is.
 */
export function NavLink(props: NavLinkProps) {
  const { icon, children, current, render, onClick, ...rest } = props
  const press = useSidebarPress(onClick)
  const place = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: 'wren-sidebar-row',
        children: <RowContent icon={icon}>{children}</RowContent>,
      },
      currentPageProps(current),
      rest,
      { onClick: press },
    ),
  })
  return <TruncateTrigger>{place}</TruncateTrigger>
}

/** A row that acts rather than goes somewhere: a NavLink's row, as a button. */
export function NavButton(props: NavButtonProps) {
  const { icon, children, onClick, type = 'button', ...rest } = props
  const press = useSidebarPress(onClick)
  return (
    <TruncateTrigger>
      <button {...rest} type={type} onClick={press} className="wren-sidebar-row">
        <RowContent icon={icon}>{children}</RowContent>
      </button>
    </TruncateTrigger>
  )
}

/** The way into the app's search: a row as a place's is, with the search's glyph. */
export function SidebarSearch(props: SidebarSearchProps) {
  const { label, onClick, type = 'button', ...rest } = props
  const press = useSidebarPress(onClick)
  return (
    <TruncateTrigger>
      <button
        {...rest}
        type={type}
        aria-keyshortcuts={keyShortcuts(SEARCH_KEYS)}
        onClick={press}
        className="wren-sidebar-row"
      >
        <RowContent icon={<Search />}>{label}</RowContent>
      </button>
    </TruncateTrigger>
  )
}

/**
 * Who is signed in, at the head of the sidebar: their avatar and name on a borderless row that
 * the pointer lights, a chevron after the name while the pointer or the keyboard's focus is in
 * the sidebar, and their menu under it, headed by who they are, a choice in which closes the
 * panel it is in. A name or a line on the account too long for the row is cut, and shown whole
 * from it, as it is at the menu's head.
 */
export function SidebarAccount(props: SidebarAccountProps) {
  const { name, avatar, detail, children } = props
  const onOpenChange = useSidebarMenuChange()
  return (
    <Menu
      onOpenChange={onOpenChange}
      trigger={
        <TruncateTrigger>
          <button type="button" className="wren-sidebar-account">
            <Avatar name={name}>{avatar}</Avatar>
            <span className="wren-sidebar-account-words">
              <span className="wren-sidebar-account-line">
                <span className="wren-sidebar-account-name">
                  <Truncate>{name}</Truncate>
                </span>
                <ChevronDown aria-hidden="true" className="wren-sidebar-account-chevron" />
              </span>
              {detail && (
                <span className="wren-sidebar-account-detail">
                  <Truncate>{detail}</Truncate>
                </span>
              )}
            </span>
          </button>
        </TruncateTrigger>
      }
    >
      <AccountHead name={name} avatar={avatar} detail={detail} />
      <MenuSeparator />
      {children}
    </Menu>
  )
}

/**
 * Who the menu belongs to, at its head, as LobeHub heads its user panel: their avatar, their
 * name in bold over the line on the account, each whole over as many lines as it takes. It is
 * not an action.
 */
function AccountHead({ name, avatar, detail }: Omit<SidebarAccountProps, 'children'>) {
  return (
    <div className="wren-sidebar-account-head">
      <Avatar name={name}>{avatar}</Avatar>
      <span className="wren-sidebar-account-head-words">
        <span className="wren-sidebar-account-head-name">{name}</span>
        {detail && <span className="wren-sidebar-account-head-detail">{detail}</span>}
      </span>
    </div>
  )
}

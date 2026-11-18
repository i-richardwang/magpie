import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { ChevronDown, Menu as MenuGlyph, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

import { keyShortcuts } from '../contract/kbd'
import { useLabels } from '../contract/labels'
import type {
  AppShellProps,
  NavButtonProps,
  NavLinkProps,
  SidebarAccountProps,
  SidebarProps,
  SidebarSearchProps,
} from '../contract/shell'
import { SEARCH_KEYS } from '../contract/shell'
import type { SidebarPlace } from '../contract/sidebar'
import {
  SIDEBAR_PLACE,
  setSidebarCollapsed,
  setSidebarWidth,
  useSidebarCollapsed,
  useSidebarPress,
  useSidebarWidth,
} from '../contract/sidebar'
import { Avatar } from './avatar'
import { usePressScale } from './button'
import { Menu } from './menu'
import { Tooltip } from './tooltip'

// The frame of an app, drawn by styles/wren/components/shell.css: the sidebar on the canvas,
// its places in rows, and beside it the page in a card inset from the window's edges. The
// sidebar folds out of sight, sliding behind its own edge, and opens again from a button at the
// top left of the card; it is made wider or narrower by dragging that edge, and folds and
// opens from the keyboard with Mod+[. Where the window is too narrow for it beside the page, a
// bar over the page opens the same sidebar as a panel from the left edge.

/** How wide the sidebar may be made, and how wide it is until it is made otherwise. */
const WIDTH = { min: 240, max: 400, initial: 280 }

/** How far one press of an arrow key moves the sidebar's edge, and with Shift held. */
const STEP = { key: 10, fast: 50 }

/** The window too narrow for the sidebar beside the page, as the stylesheet's breakpoint says it. */
const NARROW = '(width < 992px)'

const clampWidth = (px: number) => Math.min(WIDTH.max, Math.max(WIDTH.min, px))

/** The page is in a field where Mod+[ means something of its own. */
function typingIn(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** Folds the sidebar or opens it on Mod+[, wherever the focus is but in a field, while the sidebar is beside the page. */
function onFoldKey(event: KeyboardEvent) {
  if (event.code !== 'BracketLeft' || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
  if (event.repeat || typingIn(event.target) || window.matchMedia(NARROW).matches) return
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
 * the pointer is over it, giving under a press on a Button's spring; its name and the keys that
 * do the same are in a tooltip under it.
 */
function FrameButton(
  props: Omit<React.ComponentProps<'button'>, 'className' | 'children'> & {
    label: string
    glyph: React.ReactNode
    className?: string | undefined
  },
) {
  const { label, glyph, className, ...rest } = props
  const pressRef = usePressScale<HTMLButtonElement>(true)
  return (
    <Tooltip content={label} keys={FOLD_KEYS} side="bottom">
      <button type="button" aria-label={label} {...rest} ref={pressRef} className={clsx('wren-shell-icon', className)}>
        {glyph}
      </button>
    </Tooltip>
  )
}

/** The button that folds the sidebar, at the end of its first row; shown while the pointer or the focus is in the sidebar. */
function FoldButton() {
  const labels = useLabels()
  return (
    <FrameButton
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
 * the page's header leaves room for it.
 */
export function AppShell(props: AppShellProps) {
  const { sidebar, children, className } = props
  const labels = useLabels()
  const mainId = useId()
  const folded = useSidebarCollapsed()
  return (
    <div className={clsx('wren-shell', className)}>
      <a
        href={`#${mainId}`}
        className="wren-shell-skip"
        // The page's address is the router's: the link moves the focus without changing it.
        onClick={(event) => {
          event.preventDefault()
          document.getElementById(mainId)?.focus()
        }}
      >
        {labels.skipToContent}
      </a>
      {sidebar}
      <div className="wren-shell-page">
        {folded && (
          <FrameButton
            label={labels.expandSidebar}
            aria-expanded={false}
            glyph={<PanelLeftOpen aria-hidden="true" />}
            onClick={() => setSidebarCollapsed(false)}
            className="wren-shell-open"
          />
        )}
        <main id={mainId} tabIndex={-1} className="wren-shell-main">
          {children}
        </main>
      </div>
    </div>
  )
}

/**
 * The edge the sidebar is made wider or narrower by: dragged, by the arrow keys (Shift for
 * larger steps, Home and End for its bounds), and given back its own width by a double click.
 * A drag that Escape ends puts the edge back where it started. Drawn as nothing, it shows
 * only the pointer that drags it, and the focus ring.
 */
function ResizeHandle({ onResizing }: { onResizing: (resizing: boolean) => void }) {
  const given = useSidebarWidth()
  const width = clampWidth(given ?? WIDTH.initial)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)

  const end = (keep: boolean) => {
    const session = drag.current
    if (!session) return
    drag.current = null
    onResizing(false)
    if (!keep) setSidebarWidth(session.from)
  }

  useEffect(() => {
    const cancel = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && drag.current) end(false)
    }
    document.addEventListener('keydown', cancel, true)
    return () => document.removeEventListener('keydown', cancel, true)
  })

  return (
    <hr
      tabIndex={0}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={WIDTH.min}
      aria-valuemax={WIDTH.max}
      className="wren-sidebar-handle"
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, from: width, moved: false }
      }}
      onPointerMove={(event) => {
        const session = drag.current
        if (!session) return
        const offset = event.clientX - session.x
        if (!session.moved) {
          if (Math.abs(offset) < 3) return
          session.moved = true
          onResizing(true)
        }
        setSidebarWidth(clampWidth(session.from + (document.dir === 'rtl' ? -offset : offset)))
      }}
      onPointerUp={() => end(true)}
      onLostPointerCapture={() => end(true)}
      onPointerCancel={() => end(false)}
      onDoubleClick={() => setSidebarWidth(null)}
      onKeyDown={(event) => {
        const step = event.shiftKey || event.key.startsWith('Page') ? STEP.fast : STEP.key
        const grow = document.dir === 'rtl' ? -1 : 1
        const next: Record<string, number> = {
          ArrowRight: width + step * grow,
          ArrowLeft: width - step * grow,
          PageUp: width - step,
          PageDown: width + step,
          Home: WIDTH.min,
          End: WIDTH.max,
        }
        const to = next[event.key]
        if (to === undefined) return
        event.preventDefault()
        setSidebarWidth(clampWidth(to))
      }}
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
  const [resizing, setResizing] = useState(false)
  const [open, setOpen] = useState(false)
  const [column] = useState<SidebarPlace>(() => ({ place: 'column', close: () => {} }))
  const [panel] = useState<SidebarPlace>(() => ({ place: 'panel', close: () => setOpen(false) }))
  useFoldKey()

  return (
    <>
      <div className="wren-sidebar" data-resizing={resizing || undefined}>
        <div className="wren-sidebar-clip">
          <nav
            aria-label={labels.navigation}
            inert={folded}
            aria-hidden={folded || undefined}
            className="wren-sidebar-column"
          >
            <SIDEBAR_PLACE value={column}>
              <SidebarContent {...props} end={<FoldButton />} />
            </SIDEBAR_PLACE>
          </nav>
        </div>
        {!folded && <ResizeHandle onResizing={setResizing} />}
      </div>
      <BaseDrawer.Root open={open} onOpenChange={setOpen} swipeDirection="left">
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
          <BaseDrawer.Backdrop className="wren-panel-edge-backdrop" />
          <BaseDrawer.Viewport className="wren-panel-edge-viewport">
            <BaseDrawer.Popup className="wren-panel-edge wren-sidebar-panel">
              <BaseDrawer.Title className="sr-only">{labels.navigation}</BaseDrawer.Title>
              <SIDEBAR_PLACE value={panel}>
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

/** A row's icon, in its 28px box, and its words, cut short with an ellipsis where the sidebar ends. */
function RowContent({ icon, children }: { icon: React.ReactNode; children: string }) {
  return (
    <>
      <span aria-hidden="true" className="wren-sidebar-row-icon">
        {icon}
      </span>
      <span className="wren-sidebar-row-label">{children}</span>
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
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: 'wren-sidebar-row',
        // A router's link says where one is itself; a plain one is told.
        ...(current ? { 'aria-current': 'page' as const } : {}),
        children: <RowContent icon={icon}>{children}</RowContent>,
      },
      rest,
      { onClick: press },
    ),
  })
}

/** A row that acts rather than goes somewhere: a NavLink's row, as a button. */
export function NavButton(props: NavButtonProps) {
  const { icon, children, onClick, type = 'button', ...rest } = props
  const press = useSidebarPress(onClick)
  return (
    <button {...rest} type={type} onClick={press} className="wren-sidebar-row">
      <RowContent icon={icon}>{children}</RowContent>
    </button>
  )
}

/** The way into the app's search: a row as a place's is, with the search's glyph. */
export function SidebarSearch(props: SidebarSearchProps) {
  const { label, onClick, type = 'button', ...rest } = props
  const press = useSidebarPress(onClick)
  return (
    <button
      {...rest}
      type={type}
      aria-keyshortcuts={keyShortcuts(SEARCH_KEYS)}
      onClick={press}
      className="wren-sidebar-row"
    >
      <RowContent icon={<Search />}>{label}</RowContent>
    </button>
  )
}

/**
 * Who is signed in, at the head of the sidebar: their avatar and name on a borderless row that
 * the pointer lights, a chevron after the name while the pointer or the focus is in the
 * sidebar, and their menu under it.
 */
export function SidebarAccount(props: SidebarAccountProps) {
  const { name, avatar, detail, children } = props
  return (
    <Menu
      trigger={
        <button type="button" className="wren-sidebar-account">
          <Avatar name={name}>{avatar}</Avatar>
          <span className="wren-sidebar-account-words">
            <span className="wren-sidebar-account-line">
              <span className="wren-sidebar-account-name">{name}</span>
              <ChevronDown aria-hidden="true" className="wren-sidebar-account-chevron" />
            </span>
            {detail && <span className="wren-sidebar-account-detail">{detail}</span>}
          </span>
        </button>
      }
    >
      {children}
    </Menu>
  )
}

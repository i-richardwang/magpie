import { createContext, use, useSyncExternalStore } from 'react'

// What every style's sidebar does the same way, whatever it looks like: whether it is folded,
// and how wide it was made where the style lets it be, both kept for the next visit and held on
// the document's root, so a style's sheets draw it with no script of their own and a page that
// was left folded never paints open first. And where a sidebar's rows are drawn: in the column
// beside the page, or in the panel a narrow window opens over it, which a row pressed closes.

const FOLDED_KEY = 'ui.sidebar'
const WIDTH_KEY = 'ui.sidebar-width'

/**
 * Restores the sidebar as it was left before the page paints: `data-sidebar="collapsed"` on the
 * root while it is folded, and `--sidebar-width` on the root where it was made wider or
 * narrower. The app puts it in its document's `<head>`, as it does the colour scheme's.
 */
export const SIDEBAR_SCRIPT = `try{var r=document.documentElement,s=localStorage;if(s.getItem('${FOLDED_KEY}')==='collapsed')r.dataset.sidebar='collapsed';var w=Number(s.getItem('${WIDTH_KEY}'));if(w>0)r.style.setProperty('--sidebar-width',w+'px')}catch(e){}`

/** Calls `onChange` whenever the root's record of the sidebar changes, from this page or another of the app's. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-sidebar', 'style'] })
  return () => observer.disconnect()
}

/** Keeps a choice for the next visit; where storage is refused, it holds for this one only. */
function keep(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage refused: the root still holds it while the page is open.
  }
}

const folded = () => document.documentElement.dataset.sidebar === 'collapsed'

/** Whether the sidebar is folded; open while the page is drawn on a server. */
export const useSidebarCollapsed = () => useSyncExternalStore(subscribe, folded, () => false)

/** Folds the sidebar or opens it, and keeps that for the next visit. */
export function setSidebarCollapsed(collapsed: boolean) {
  const root = document.documentElement
  if (collapsed) root.dataset.sidebar = 'collapsed'
  else delete root.dataset.sidebar
  keep(FOLDED_KEY, collapsed ? 'collapsed' : null)
}

const width = () => {
  const given = Number.parseFloat(document.documentElement.style.getPropertyValue('--sidebar-width'))
  return Number.isFinite(given) ? given : null
}

/** The width in pixels the sidebar was made, or `null` while it has the style's own. */
export const useSidebarWidth = () => useSyncExternalStore(subscribe, width, () => null)

/**
 * Makes the sidebar `px` wide, or gives it back its own width (`null`), and keeps that for the
 * next visit. The style that lets it be resized holds it within its own bounds.
 */
export function setSidebarWidth(px: number | null) {
  const root = document.documentElement
  if (px === null) root.style.removeProperty('--sidebar-width')
  else root.style.setProperty('--sidebar-width', `${Math.round(px)}px`)
  keep(WIDTH_KEY, px === null ? null : String(Math.round(px)))
}

/** Where a sidebar's rows are drawn: the column beside the page, or the panel over it, and how that panel is closed. */
export interface SidebarPlace {
  place: 'column' | 'panel'
  /** Closes the panel the rows are in; in the column it does nothing. */
  close: () => void
}

/** Set by a style's sidebar round what it draws in each place. */
export const SIDEBAR_PLACE = createContext<SidebarPlace>({ place: 'column', close: () => {} })

/**
 * What a sidebar's row does once pressed, after its caller's own `onClick`: in the panel, it
 * closes it, unless that `onClick` kept the press from doing what it does (`preventDefault`).
 * A router's link keeps the browser from following it, to go there itself: that is no reason
 * to stay open, whichever runs first.
 */
export function useSidebarPress<Event extends React.MouseEvent>(onClick: ((event: Event) => void) | undefined) {
  const { close } = use(SIDEBAR_PLACE)
  return (event: Event) => {
    const prevented = event.defaultPrevented
    onClick?.(event)
    if (prevented || !event.defaultPrevented) close()
  }
}

/**
 * Where the rows calling it are drawn. A row the sidebar's caller adds of its own (a search
 * that opens a palette) closes the panel with it before it does what it does.
 */
export const useSidebarPlace = () => use(SIDEBAR_PLACE)

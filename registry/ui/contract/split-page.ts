import { useSyncExternalStore } from 'react'

// A page in two panels, in every style: the main one, which holds what the page is for (a
// grid of cards), and a side one beside it, which holds what is looked at alongside (a
// PaneList). Each is named by its own heading, the main one's the page's `h1` and the side
// one's an `h2`, with the controls acting on what it holds beside it, and each is a region
// named by that heading that scrolls by itself. What a panel holds runs to its edges and keeps
// the style's gutter itself. Where the window is too narrow for both side by side, the side
// one comes after the main one. How the panels are drawn and parted, and whether the side one
// can be made wider, are the style's.
//
// Where a style lets the side panel be made wider or narrower, the width it was made is kept
// for the next visit, as the sidebar's is (sidebar.ts). A SplitPage is drawn by script alone,
// so it reads the width kept as it is first drawn, and needs nothing in the document's head.

/** One panel of a SplitPage. */
export interface SplitPane {
  /** What the panel holds: its heading, and the name of its region. */
  title: string
  /** Controls acting on what the panel holds (a range, a refresh), at its header's end. */
  actions?: React.ReactNode | undefined
  /** What it holds: CardGrid, PaneList, PanelEmpty. */
  children: React.ReactNode
}

export interface SplitPageProps {
  /** What the page is for; its title is the page's `h1`. */
  main: SplitPane
  /** What is looked at beside it; its title is an `h2`. */
  side: SplitPane
}

/** What a SplitPage's panel says in place of what it holds while it has nothing: one line, in the panel's own size. */
export interface PanelEmptyProps {
  children: React.ReactNode
}

const WIDTH_KEY = 'ui.side-panel-width'

const listeners = new Set<() => void>()

/** Calls `onChange` whenever the width kept changes, on this page or in another of the app's. */
function subscribe(onChange: () => void) {
  listeners.add(onChange)
  const fromElsewhere = (event: StorageEvent) => {
    if (event.key === WIDTH_KEY) onChange()
  }
  window.addEventListener('storage', fromElsewhere)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', fromElsewhere)
  }
}

/** The width made on this visit where storage refused to keep it; `undefined` while storage holds it. */
let refused: number | null | undefined

/** The width kept, or `null` where none is. */
function kept() {
  if (refused !== undefined) return refused
  try {
    const given = Number(localStorage.getItem(WIDTH_KEY))
    return given > 0 ? given : null
  } catch {
    return null
  }
}

/** The width in pixels the side panel was made, or `null` while it has the style's own. */
export const useSidePanelWidth = () => useSyncExternalStore(subscribe, kept, () => null)

/**
 * Makes the side panel `px` wide, or gives it back its own width (`null`), and keeps that for
 * the next visit. The style that lets it be resized holds it within its own bounds.
 */
export function setSidePanelWidth(px: number | null) {
  const value = px === null ? null : Math.round(px)
  try {
    if (value === null) localStorage.removeItem(WIDTH_KEY)
    else localStorage.setItem(WIDTH_KEY, String(value))
    refused = undefined
  } catch {
    refused = value
  }
  for (const listener of listeners) listener()
}

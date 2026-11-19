import { useSyncExternalStore } from 'react'

// The colour scheme a page is drawn in, whatever style draws it: the system's, unless the
// viewer chose light or dark. The choice is held on the document's root, `data-theme="light"`
// or `"dark"`, which every style's sheets turn into `color-scheme` (docs/contract.md), so they
// need no script of their own; it is a preference of the browser, kept in its storage for the
// next visit and restored before the page paints. The control that chooses it is the app's,
// drawn with the contract's Segmented (or a Select, a Menu), in the app's own words.

const KEY = 'ui.theme'

/** What the viewer chose: to follow the system, or one scheme whatever the system says. */
export type ColorScheme = 'system' | 'light' | 'dark'

/** The choices, in the order a control offers them. */
export const COLOR_SCHEMES: readonly ColorScheme[] = ['system', 'light', 'dark']

/**
 * Restores the scheme chosen before the page paints, so a page never shows the other one
 * first. The app puts it in its document's `<head>`, beside `SIDEBAR_SCRIPT`.
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`

const SYSTEM_DARK = '(prefers-color-scheme: dark)'

const chosen = (): ColorScheme => {
  const theme = document.documentElement.dataset.theme
  return theme === 'light' || theme === 'dark' ? theme : 'system'
}

/** Calls `onChange` whenever the root's record of the scheme changes. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

/** The scheme chosen; `system` while the page is drawn on a server. */
export const useColorScheme = () => useSyncExternalStore(subscribe, chosen, () => 'system' as const)

/**
 * Holds every transition still while the scheme changes, so the page turns at once rather than
 * each part fading at its own pace. The new colours are reckoned with no transition, and the
 * hold is let go after, which moves nothing.
 */
function turnAtOnce(change: () => void) {
  const still = document.createElement('style')
  still.textContent = '*,*::before,*::after{transition:none!important}'
  document.head.append(still)
  change()
  getComputedStyle(document.documentElement).colorScheme
  setTimeout(() => still.remove(), 1)
}

/** Draws the page in `scheme` and keeps it for the next visit; where storage is refused, for this one only. */
export function setColorScheme(scheme: ColorScheme) {
  turnAtOnce(() => {
    const root = document.documentElement
    if (scheme === 'system') delete root.dataset.theme
    else root.dataset.theme = scheme
  })
  try {
    if (scheme === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, scheme)
  } catch {
    // Storage refused: the root still holds it while the page is open.
  }
}

const systemDark = () => typeof matchMedia === 'function' && matchMedia(SYSTEM_DARK).matches

const drawnDark = () => {
  const scheme = chosen()
  return scheme === 'system' ? systemDark() : scheme === 'dark'
}

/** Calls `onChange` whenever the scheme the page is drawn in may have changed: chosen again, or the system's changed under it. */
function subscribeDrawn(onChange: () => void) {
  const unsubscribe = subscribe(onChange)
  const system = typeof matchMedia === 'function' ? matchMedia(SYSTEM_DARK) : null
  system?.addEventListener('change', onChange)
  return () => {
    unsubscribe()
    system?.removeEventListener('change', onChange)
  }
}

/**
 * Whether the page is drawn dark: by the viewer's choice, or the system's where they chose
 * none; light while it is drawn on a server. For what is drawn with no style's sheets to follow
 * the scheme for it: a map's tiles, a chart's canvas.
 */
export const useDark = () => useSyncExternalStore(subscribeDrawn, drawnDark, () => false)

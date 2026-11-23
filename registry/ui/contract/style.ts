import type { Style } from './components'
import { keep, kept } from './stored'

// Which style draws an app, as it runs. An app that keeps to one style names it in its index and
// needs none of this. One that lets its viewer choose writes, beside its index, the list it would
// have for each style alone (`index.laper.ts`, `index.wren.ts`), and its index takes its
// components from `loadStyle` before anything is drawn: only the chosen style's list is fetched,
// and its pages, importing from the index alone, are drawn by either. The choice is a preference
// of the browser, kept in its storage like the colour scheme's, and named on the document's root
// as `data-style`, which says whose sheets draw the page. It is made in the browser, once for
// each page: choosing another style starts the page again.

const KEY = 'ui.style'

/**
 * Names on the root the style chosen before the page paints, so a page never shows another
 * style's ground first. The app puts it in its document's `<head>`, beside `THEME_SCRIPT`.
 */
export const STYLE_SCRIPT = `try{var s=localStorage.getItem('${KEY}');if(s)document.documentElement.dataset.style=s}catch(e){}`

let latestLoad: symbol | undefined
/** The styles the app offers and the one drawing the page, once its index has loaded one. */
let offer: { styles: readonly string[]; chosen: string } | undefined

/** A style's list, as the app's index gives it to `loadStyle`. */
type StyleList = () => Promise<Partial<Style>>

/** A component is available to the app only when every possible module requires that export. */
type SharedComponents<Module> = {
  [Name in keyof Module & keyof Style as [Module] extends [Pick<Style, Name>] ? Name : never]: Style[Name]
}

/**
 * Loads the components of the style chosen: the one kept for this browser, where the app offers
 * it, or else the first given, the app's own until its viewer chooses (its root names it in the
 * HTML). A choice of a style the app no longer offers is forgotten. The root is set to name the
 * style loaded, so its sheets draw the page. Each list gives the contract's components as the
 * contract types them, and the index has what every list gives. The app supplies at least one
 * list. A failed import preserves the last loaded style. When loads overlap, only the newest
 * request may publish its list. An older list that finishes loading rejects with AbortError.
 */
export async function loadStyle<Lists extends Record<string, StyleList>>(lists: Lists) {
  const given = Object.entries(lists)
  const choice = kept(KEY)
  const entry = given.find(([style]) => style === choice) ?? given[0]
  if (entry === undefined) throw new Error('loadStyle is given a list for one style at least')
  const [chosen, list] = entry
  const load = Symbol(chosen)
  latestLoad = load
  const drawn = await list()
  if (latestLoad !== load) throw new DOMException('A newer style was requested', 'AbortError')
  if (choice !== null && choice !== chosen && kept(KEY) === choice) keep(KEY, null)
  document.documentElement.dataset.style = chosen
  offer = { styles: given.map(([style]) => style), chosen }
  return drawn as SharedComponents<Awaited<ReturnType<Lists[keyof Lists]>>>
}

function current() {
  if (offer === undefined) throw new Error('No style is chosen: the app’s index loads one with loadStyle')
  return offer
}

/** The styles the app offers, in the order its index gives them: what its control offers. */
export const offeredStyles = () => current().styles

/** The style drawing the page, which stays until the page starts again. */
export const chosenStyle = () => current().chosen

/**
 * Draws the page with `style` from now on: kept for the next visit, and the page started again
 * with it. Says whether it is: not for a style the app does not offer or the one drawing the
 * page, nor where the browser keeps nothing, as the page would start again unchanged.
 */
export function setStyle(style: string) {
  const { styles, chosen } = current()
  if (style === chosen || !styles.includes(style)) return false
  if (!keep(KEY, style)) return false
  location.reload()
  return true
}

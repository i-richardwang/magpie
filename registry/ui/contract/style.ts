import type { Style } from './components'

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

/** The styles the app offers and the one drawing the page, once its index has loaded one. */
let offer: { styles: readonly string[]; chosen: string } | undefined

/** The style kept for this browser; none where it keeps nothing. */
function kept() {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/** A style's list, as the app's index gives it to `loadStyle`. */
type StyleList = () => Promise<Partial<Style>>

/** What every list gives, typed as the contract's. */
type Drawn<Lists extends Record<string, StyleList>> = {
  [Name in keyof Awaited<ReturnType<Lists[keyof Lists]>> & keyof Style]: Style[Name]
}

/**
 * Loads the components of the style chosen: the one kept for this browser, where the app offers
 * it, or else the first given, the app's own until its viewer chooses (its root names it in the
 * HTML). A choice of a style the app no longer offers is forgotten. The root is set to name the
 * style loaded, so its sheets draw the page. Each list gives the contract's components as the
 * contract types them, and the index has what every list gives; it is given one list at least.
 */
export async function loadStyle<Lists extends Record<string, StyleList>>(lists: Lists): Promise<Drawn<Lists>> {
  const given = Object.entries(lists)
  const choice = kept()
  const entry = given.find(([style]) => style === choice) ?? given[0]
  if (entry === undefined) throw new Error('loadStyle is given a list for one style at least')
  const [chosen, list] = entry
  if (choice !== null && choice !== chosen) localStorage.removeItem(KEY)
  document.documentElement.dataset.style = chosen
  offer = { styles: given.map(([style]) => style), chosen }
  return (await list()) as Drawn<Lists>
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
  try {
    localStorage.setItem(KEY, style)
  } catch {
    return false
  }
  location.reload()
  return true
}

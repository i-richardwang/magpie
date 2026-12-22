// The geometry check's report (geometry.ts): what the probe found laid out wrong on a page, a line
// to each kind of fault in each place, and those lines gathered over every page, window and
// scheme, so the frame round every page, which draws the same on each, is told of once.

import type { Corner, Layout, Side } from './probe'

export type Scheme = 'light' | 'dark'

/** A line of the report: where it was found (the style and window, the scheme, the page), and what. */
export interface Finding {
  where: string
  scheme: Scheme
  page: string
  problem: string
}

/** How many names a line gives before it counts the rest. */
const NAMED = 3

/** `names` in a line of prose: the first few, quoted, then how many more. */
export function listed(names: readonly string[]) {
  const quoted = names.slice(0, NAMED).map((name) => `"${name}"`)
  const more = names.length - quoted.length
  if (more > 0) return `${quoted.join(', ')} and ${more} more`
  return quoted.length > 1 ? `${quoted.slice(0, -1).join(', ')} and ${quoted.at(-1)}` : (quoted[0] ?? '')
}

/** How far past an edge something stands, on each side and at each corner it does, the edge being `whose`. */
export const sides = (past: Partial<Record<Side | Corner, number>>, whose = 'its') =>
  Object.entries(past)
    .map(([side, by]) => `${by}px past ${whose} ${side}`)
    .join(', ')

/** The farthest of each side in `all`. */
function farthest(all: readonly Partial<Record<Side, number>>[]) {
  const past: Partial<Record<Side, number>> = {}
  for (const each of all)
    for (const [side, by] of Object.entries(each) as [Side, number][]) past[side] = Math.max(past[side] ?? 0, by)
  return past
}

/** `all` in groups of the same `key`, in the order each group is first met. */
function grouped<Each>(all: readonly Each[], key: (each: Each) => string) {
  const groups = new Map<string, Each[]>()
  for (const each of all) groups.set(key(each), [...(groups.get(key(each)) ?? []), each])
  return [...groups.values()] as [Each, ...Each[]][]
}

/**
 * What is laid out wrong on a page as it rests, a line to each fault in each place: the words
 * of boxes drawn alike in one place (a row's links) together, as are what boxes drawn alike
 * hold that stands out of them (a table's cells), the overlaps of one row's items, and the
 * squashed items of one scroller.
 */
export function misplaced(layout: Layout) {
  const spills = grouped(layout.spills, (spill) => `${spill.box}\n${spill.how}\n${spill.by}`).map((same) => {
    const [spill] = same
    const one = same.length === 1
    const words = one
      ? `${spill.box}: its words "${spill.words}"`
      : `${same.length} of ${spill.box}: their words ${listed(same.map((each) => each.words))}`
    const past = farthest(same.map((each) => each.past))
    const upTo = one ? '' : 'up to '
    if (spill.how === 'past') return `${words} stand ${upTo}${sides(past, one ? 'its' : 'their')}`
    if (spill.how === 'cut') return `${words} are cut off by ${spill.by}, standing ${upTo}${sides(past)}`
    return `${words} are cut short with an ellipsis, and nothing shows them whole`
  })
  const overruns = grouped(layout.overruns, (overrun) => `${overrun.box}\n${overrun.drawn}`).map((same) => {
    const [{ box, drawn, words }] = same
    const past = farthest(same.map((each) => each.past))
    if (same.length === 1)
      return `${box} is too small for ${drawn}${words ? ` "${words}"` : ''}, which stands ${sides(past)}`
    const named = [...new Set(same.map((each) => each.words).filter(Boolean))]
    const listing = named.length > 0 ? `, ${listed(named)},` : ','
    return `${box} is too small for ${same.length} of the ${drawn} it holds${listing} which stand up to ${sides(past)}`
  })
  const overlaps = grouped(layout.overlaps, (overlap) => overlap.row).map((same) => {
    const most = same.reduce((a, b) => (b.width * b.height > a.width * a.height ? b : a))
    const size = `${most.width}px by ${most.height}px`
    return same.length === 1
      ? `${most.first} and ${most.second}, side by side in ${most.row}, are drawn over each other, ${size}`
      : `${most.row}: ${same.length} pairs of its items are drawn over each other, the most ${most.first} and ${most.second}, ${size}`
  })
  const squashes = grouped(layout.squashes, (squash) => squash.scroller).map((same) => {
    const most = same.reduce((a, b) => (b.needs - b.width > a.needs - a.width ? b : a))
    const scrolls = most.scrolls > 0 ? `scrolls only ${most.scrolls}px` : 'does not scroll'
    const squashed = `squashed to ${most.width}px of the ${most.needs}px it needs`
    return same.length === 1
      ? `${most.item} is ${squashed} in ${most.scroller}, which ${scrolls}`
      : `${most.scroller}, which ${scrolls}: ${same.length} of its items are squashed narrower than they need, the most ${most.item}, ${squashed}`
  })
  return [...spills, ...overruns, ...overlaps, ...squashes]
}

/** How many pages a line of the report names before it counts the rest. */
const PAGES_NAMED = 3

/**
 * The report, a line to each problem in each style and window: told once where it is found on
 * several pages (the frame round every page draws the same), naming them, and as light's where
 * dark finds it too, so that what is dark's alone says so.
 */
export function collate(findings: readonly Finding[]) {
  return grouped(findings, (finding) => `${finding.where}\n${finding.problem}`).map((same) => {
    const [{ where, problem }] = same
    const pages = [...new Set(same.map((finding) => finding.page))]
    const named = pages.slice(0, PAGES_NAMED).join(', ')
    const more = pages.length - PAGES_NAMED
    const on = more > 0 ? `${named} and ${more} more page${more === 1 ? '' : 's'}` : named
    const dark = same.some((finding) => finding.scheme === 'light') ? '' : ', dark'
    return `${where}${dark}, ${on}: ${problem}`
  })
}

// Whether pointing at a choice makes it look chosen, read off the pixels (geometry.ts): of each
// group on a page one of which is chosen (tabs, a segmented track, a toolbar's toggles, a nav's
// links), the chosen one and another are drawn at rest, then the other with the pointer on it,
// and the chosen one again. Read off pixels, not styles, as what marks the chosen one may be
// drawn by something else (a thumb sliding under it, its ::before), and a person sees only what
// is drawn.

import type { ElementHandle, Page } from 'playwright'

import type { Image } from './png'
import { decodePng } from './png'

/** A colour, its red, green and blue from 0 to 255. */
export type Rgb = readonly [number, number, number]

/** How something is drawn, at a glance: the colour filling most of it, and the one its words or marks are drawn in. */
export interface Look {
  fill: Rgb
  /** The colour words and marks are drawn in on the fill, `null` where nothing is drawn on it. */
  ink: Rgb | null
}

/**
 * The least difference between two colours, as CIE76 reckons it, that a person tells apart: two
 * looks closer than this in every way they differ are the same look.
 */
export const TOLD_APART = 2.3

/** The part of an image a speck covers: less of a colour than this may be a stray pixel. */
const SPECK = 0.005

const linear = (channel: number) => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

/** A colour in CIELAB, under daylight. */
function lab([red, green, blue]: Rgb) {
  const [r, g, b] = [linear(red), linear(green), linear(blue)]
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (t * 24389) / 27 / 116 + 16 / 116)
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047)
  const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b)
  const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)] as const
}

/** How far apart two colours look, as CIE76 reckons it. */
export function difference(a: Rgb, b: Rgb) {
  const [l1, a1, b1] = lab(a)
  const [l2, a2, b2] = lab(b)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

export const hex = (color: Rgb) => `#${color.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`

/** Colours less far than this from an image's fill are the fill shaded (at an edge, a corner, a shadow), not drawn on it. */
const ON_FILL = 10

/**
 * How an image is drawn, at a glance: its commonest colour is its fill, and its ink the colour
 * reached counting a speck of pixels in from those farthest from the fill, as the smoothed edges
 * of words and marks lie between the two, and a stroke's middle, its own colour, may be thin.
 */
export function lookOf(image: Image): Look {
  const counts = new Map<number, number>()
  for (let at = 0; at < image.data.length; at += 4) {
    const key = (image.data[at]! << 16) | (image.data[at + 1]! << 8) | image.data[at + 2]!
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const colors = [...counts].map(([key, count]) => ({ color: [key >> 16, (key >> 8) & 255, key & 255] as Rgb, count }))
  const fill = colors.reduce((most, each) => (each.count > most.count ? each : most)).color
  const drawn = colors
    .map((each) => ({ ...each, away: difference(each.color, fill) }))
    .filter((each) => each.away >= ON_FILL)
    .sort((a, b) => b.away - a.away)
  const speck = Math.max(3, SPECK * image.width * image.height)
  let counted = 0
  for (const each of drawn) {
    counted += each.count
    if (counted >= speck) return { fill, ink: each.color }
  }
  return { fill, ink: null }
}

/** How far apart two colours of a look are; a colour against none, as far as can be. */
const between = (a: Rgb | null, b: Rgb | null) => (a && b ? difference(a, b) : a === b ? 0 : Infinity)

/**
 * How far apart two drawings of one colour may be read, in each way a look is read: a fill is
 * read where it is solid, exactly, but an ink is read off strokes whose edges are smoothed, so
 * the same ink round different words (the chosen one's, another's) is read up to about this far
 * apart. Colours closer than this are the same colour; a look told from another only by colours
 * closer than this is not told from it.
 */
const READ_WITHIN = { fill: TOLD_APART, ink: 10 } as const

/** The part of the difference between the chosen one and the others within which another is drawn as the chosen one is. */
const AS_CHOSEN = 1 / 4

/** The four drawings of a group a pointer is tried on: its chosen one and another at rest, then the other pointed at, and the chosen one meanwhile. */
export interface Pointed {
  chosen: Look
  other: Look
  otherPointed: Look
  chosenMeanwhile: Look
}

/**
 * What makes the one pointed at look chosen, if anything: drawn as the chosen one is in the way
 * the chosen one is seen to be told from the others, that is, nearer it than they are read
 * apart, or than a quarter of how far apart it and the others are; or the chosen one, as the
 * other is pointed at, drawn so as the others are (a thumb following the pointer). A fill covers
 * the whole of what it fills and is seen first, so where the chosen one is told by its fill,
 * that is the way it is seen to be told, whatever its ink (a heavier word, a darker icon);
 * where its fill is the others', by its ink.
 */
export function pointedLooksChosen({ chosen, other, otherPointed, chosenMeanwhile }: Pointed): string | null {
  const apart = (['fill', 'ink'] as const).filter((way) => between(chosen[way], other[way]) >= READ_WITHIN[way])
  if (apart.length === 0) return null
  const told = apart.includes('fill') ? (['fill'] as const) : apart
  const near = (look: Look, to: Look) =>
    told.every(
      (way) => between(look[way], to[way]) < Math.max(READ_WITHIN[way], AS_CHOSEN * between(chosen[way], other[way])),
    )
  const drawn = (look: Look) =>
    told
      .map((way) => `${way === 'fill' ? 'filled' : 'inked'} ${look[way] ? hex(look[way]) : 'with nothing'}`)
      .join(' and ')
  if (near(otherPointed, chosen)) return `is ${drawn(otherPointed)}, as the chosen one is`
  if (near(chosenMeanwhile, other))
    return `takes the chosen one's look from it, which is ${drawn(chosenMeanwhile)} meanwhile, as the others are`
  return null
}

/** Moves the pointer off the page, so nothing is pointed at. */
async function pointAway(page: Page) {
  await page.mouse.move(-1, -1)
  await page.evaluate(() => window.geometry.settle())
}

/** How an element is drawn now, from its pixels on the screen. */
async function lookAt(element: ElementHandle) {
  return lookOf(decodePng(await element.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' })))
}

/**
 * Points at another of each group on the page one of which is chosen, but those of a kind
 * `tried` already holds, which are drawn as those were, and says of each what makes it look
 * chosen.
 */
export async function pointAtChoices(page: Page, tried: Set<string>) {
  const problems: string[] = []
  const choices = await page.evaluate(() => window.geometry.choices())
  for (const [index, choice] of choices.entries()) {
    if (tried.has(choice.kind)) continue
    tried.add(choice.kind)
    const pair = await page.evaluateHandle((at) => window.geometry.pair(at), index)
    const chosen = (await pair.getProperty('0')).asElement()
    const other = (await pair.getProperty('1')).asElement()
    if (!chosen || !other) continue
    await pointAway(page)
    const atRest = { chosen: await lookAt(chosen), other: await lookAt(other) }
    await other.hover({ force: true })
    await page.evaluate(() => window.geometry.settle())
    if (!(await other.evaluate((element) => element.matches(':hover')))) {
      problems.push(`${choice.other} could not be pointed at, as something stands over it`)
      continue
    }
    const pointed = { ...atRest, otherPointed: await lookAt(other), chosenMeanwhile: await lookAt(chosen) }
    await pointAway(page)
    const verdict = pointedLooksChosen(pointed)
    if (verdict) problems.push(`${choice.other}, pointed at, ${verdict}, ${choice.chosen}`)
  }
  return problems
}

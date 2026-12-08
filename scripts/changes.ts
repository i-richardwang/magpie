// What changed between two shots of a page (compare.ts): how many of its pixels, where, and a
// picture of it, the page as it is now drawn faintly and every pixel that changed drawn over it
// in one bright colour. A pixel has changed where a person could tell what it is from what it
// was (looks.ts): Chromium draws the smoothed edges of glyphs and layers a shade lighter or
// darker from one run to the next, which no one could see.

import { difference, TOLD_APART } from './looks'
import type { Image } from './png'

/** Where on a shot something stands, in pixels from its top left. */
export interface Area {
  left: number
  top: number
  right: number
  bottom: number
}

export interface Changes {
  /** How many pixels changed: drawn so as to be told from what they were, or there in one shot and not the other. */
  changed: number
  /** How many pixels the larger of the two shots covers, every one either could have changed. */
  of: number
  /** The least area holding every pixel that changed; `null` where none did. */
  area: Area | null
  picture: Image
}

/** The colour a changed pixel is drawn in, which nothing drawn faintly is. */
const CHANGED = [230, 0, 126] as const

/** How much of its darkness a pixel that did not change keeps, so the page shows faintly behind what did. */
const FAINT = 0.2

/** What changed from `before` to `after`, the two laid over each other from their top left. */
export function changesBetween(before: Image, after: Image): Changes {
  const width = Math.max(before.width, after.width)
  const height = Math.max(before.height, after.height)
  const data = new Uint8Array(width * height * 4)
  const [was, is] = [before.data, after.data]
  let changed = 0
  let [left, top, right, bottom] = [width, height, 0, 0]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4
      const from = (y * before.width + x) * 4
      const to = (y * after.width + x) * 4
      const same =
        x < before.width &&
        y < before.height &&
        x < after.width &&
        y < after.height &&
        ((was[from] === is[to] && was[from + 1] === is[to + 1] && was[from + 2] === is[to + 2]) ||
          difference([was[from]!, was[from + 1]!, was[from + 2]!], [is[to]!, is[to + 1]!, is[to + 2]!]) < TOLD_APART)
      if (same) {
        const light = 0.2126 * is[to]! + 0.7152 * is[to + 1]! + 0.0722 * is[to + 2]!
        data.fill(Math.round(255 - (255 - light) * FAINT), at, at + 3)
      } else {
        data.set(CHANGED, at)
        changed++
        left = Math.min(left, x)
        top = Math.min(top, y)
        right = Math.max(right, x + 1)
        bottom = Math.max(bottom, y + 1)
      }
      data[at + 3] = 255
    }
  }
  const area = changed > 0 ? { left, top, right, bottom } : null
  return { changed, of: width * height, area, picture: { width, height, data } }
}

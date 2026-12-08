import { describe, expect, test } from 'vitest'

import { changesBetween } from './changes'
import type { Image } from './png'

/** An image of `width` by `height` in one colour. */
function plain(width: number, height: number, color: readonly number[] = [255, 255, 255, 255]): Image {
  const data = new Uint8Array(width * height * 4)
  for (let at = 0; at < data.length; at += 4) data.set(color, at)
  return { width, height, data }
}

describe('changesBetween', () => {
  test('finds nothing changed between a shot and itself', () => {
    const shot = plain(4, 3, [10, 20, 30, 255])
    const changes = changesBetween(shot, shot)
    expect(changes).toMatchObject({ changed: 0, of: 12, area: null })
  })

  test('counts each pixel drawn otherwise, and the least area holding them all', () => {
    const before = plain(5, 4)
    const after = plain(5, 4)
    after.data.set([0, 0, 0, 255], (1 * 5 + 1) * 4)
    after.data.set([240, 240, 240, 255], (2 * 5 + 3) * 4)
    const changes = changesBetween(before, after)
    expect(changes.changed).toBe(2)
    expect(changes.area).toEqual({ left: 1, top: 1, right: 4, bottom: 3 })
  })

  test('passes over a shade no one could tell from what it was, as the edges of glyphs are drawn from one run to the next', () => {
    const before = plain(3, 1, [24, 24, 27, 255])
    const after = plain(3, 1, [24, 24, 27, 255])
    after.data.set([25, 25, 28, 255], 0)
    after.data.set([38, 38, 42, 255], 4)
    expect(changesBetween(before, after)).toMatchObject({ changed: 1, area: { left: 1, top: 0, right: 2, bottom: 1 } })
  })

  test('counts as changed what one shot reaches and the other does not', () => {
    const changes = changesBetween(plain(2, 2), plain(2, 3))
    expect(changes).toMatchObject({ changed: 2, of: 6, area: { left: 0, top: 2, right: 2, bottom: 3 } })
  })

  test('draws what changed in one bright colour over the page drawn faintly', () => {
    const before = plain(2, 1, [0, 0, 0, 255])
    const after = plain(2, 1, [0, 0, 0, 255])
    after.data.set([255, 255, 255, 255], 4)
    const { picture } = changesBetween(before, after)
    expect([...picture.data]).toEqual([204, 204, 204, 255, 230, 0, 126, 255])
  })
})

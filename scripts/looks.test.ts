import { describe, expect, test } from 'vitest'

import type { Look, Rgb } from './looks'
import { difference, hex, lookOf, pointedLooksChosen } from './looks'

/** An image of `width` by `height` filled with `fill`, with `marks` pixels of `ink` along its top rows. */
function drawn(fill: Rgb, ink: Rgb, marks: number, width = 40, height = 20) {
  const data = new Uint8Array(width * height * 4)
  for (let pixel = 0; pixel < width * height; pixel++) data.set([...(pixel < marks ? ink : fill), 255], pixel * 4)
  return { width, height, data }
}

const white: Rgb = [255, 255, 255]
const black: Rgb = [0, 0, 0]

describe('difference', () => {
  test('is nothing between a colour and itself, and about 100 from white to black', () => {
    expect(difference([12, 34, 56], [12, 34, 56])).toBe(0)
    expect(difference(white, black)).toBeCloseTo(100, 0)
  })

  test('tells one step of grey near white as less than a person sees', () => {
    expect(difference([250, 250, 250], [249, 249, 249])).toBeLessThan(2.3)
  })
})

describe('lookOf', () => {
  test('reads the commonest colour as the fill, and the marks drawn on it as the ink', () => {
    expect(lookOf(drawn(white, [31, 31, 31], 60))).toEqual({ fill: white, ink: [31, 31, 31] })
  })

  test('reads no ink where nothing but a speck, or the fill shaded, is drawn on it', () => {
    expect(lookOf(drawn(white, black, 2)).ink).toBeNull()
    expect(lookOf(drawn(white, [250, 250, 250], 200)).ink).toBeNull()
  })

  test('reads the ink off the middle of strokes, not their smoothed edges', () => {
    const image = drawn(white, [128, 128, 128], 120)
    for (let pixel = 0; pixel < 20; pixel++) image.data.set([20, 20, 20, 255], pixel * 4)
    expect(lookOf(image).ink).toEqual([20, 20, 20])
  })
})

const look = (fill: string, ink: string | null): Look => {
  const rgb = (color: string) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16)) as unknown as Rgb
  return { fill: rgb(fill), ink: ink ? rgb(ink) : null }
}

describe('pointedLooksChosen', () => {
  // A segmented track: the chosen one a white thumb on grey, the others grey with paler words.
  const chosen = look('#ffffff', '#1f1f1f')
  const other = look('#f0f0f0', '#6b6b6b')

  test('finds one pointed at drawn as the chosen one is', () => {
    const verdict = pointedLooksChosen({ chosen, other, otherPointed: chosen, chosenMeanwhile: chosen })
    expect(verdict).toBe('is filled #ffffff, as the chosen one is')
  })

  test("reads as the chosen one a hover in the chosen one's fill, though the chosen one's words are heavier", () => {
    // A menu's places: the current one filled and its word medium, so drawn darker; the one pointed at in that fill.
    const current = look('#f4f6f5', '#0c0d0d')
    const verdict = pointedLooksChosen({
      chosen: current,
      other: look('#fcfdfc', '#3a3d3c'),
      otherPointed: look('#f7f9f8', '#3a3d3c'),
      chosenMeanwhile: current,
    })
    expect(verdict).toBe('is filled #f7f9f8, as the chosen one is')
  })

  test('finds the chosen one giving its look to the one pointed at, as a thumb following the pointer', () => {
    const verdict = pointedLooksChosen({
      chosen,
      other,
      otherPointed: look('#f6f6f6', '#3a3a3a'),
      chosenMeanwhile: other,
    })
    expect(verdict).toMatch(/^takes the chosen one's look from it/)
  })

  test('lets a hover lie between the others and the chosen one', () => {
    const otherPointed = look('#f7f7f7', '#4a4a4a')
    expect(pointedLooksChosen({ chosen, other, otherPointed, chosenMeanwhile: chosen })).toBeNull()
  })

  test('reads as the chosen one a hover nearer it than a person tells apart', () => {
    const active = look('#e4e8e6', '#1f1f1f')
    const verdict = pointedLooksChosen({
      chosen: active,
      other: look('#ffffff', '#1f1f1f'),
      otherPointed: look('#e8ebea', '#1f1f1f'),
      chosenMeanwhile: active,
    })
    expect(verdict).toBe('is filled #e8ebea, as the chosen one is')
  })

  test('tells the chosen one by its ink alone where its fill is the others', () => {
    const marked = look('#ffffff', '#2563eb')
    const plain = look('#ffffff', '#6b6b6b')
    expect(
      pointedLooksChosen({
        chosen: marked,
        other: plain,
        otherPointed: look('#f5f5f5', '#6b6b6b'),
        chosenMeanwhile: marked,
      }),
    ).toBeNull()
    expect(
      pointedLooksChosen({
        chosen: marked,
        other: plain,
        otherPointed: look('#f5f5f5', '#2563eb'),
        chosenMeanwhile: marked,
      }),
    ).toBe('is inked #2563eb, as the chosen one is')
  })

  test('finds nothing where the chosen one is drawn as the others are', () => {
    expect(pointedLooksChosen({ chosen: other, other, otherPointed: chosen, chosenMeanwhile: other })).toBeNull()
  })

  test('writes colours as a reader looks them up', () => {
    expect(hex([0, 128, 255])).toBe('#0080ff')
  })
})

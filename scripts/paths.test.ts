import { describe, expect, test } from 'vitest'

import type { Box } from './paths'
import { drawnFrames, faultsOf, stallsOf } from './paths'

/** A frame every 1000/60 ms, from 0. */
const frames = (count: number) => Array.from({ length: count }, (_, at) => (at * 1000) / 60)

/** Boxes that move across alone, through `xs`. */
const across = (xs: readonly number[]) => xs.map((x): Box => [x, 0, 20, 20])

/** Where a cubic Bézier easing from (0, 0) to (1, 1) through (x1, y1) and (x2, y2) stands at `time`, both from 0 to 1. */
function eased(x1: number, y1: number, x2: number, y2: number, time: number) {
  const bezier = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3
  let [low, high] = [0, 1]
  for (let round = 0; round < 50; round++) {
    const middle = (low + high) / 2
    if (bezier(x1, x2, middle) < time) low = middle
    else high = middle
  }
  return bezier(y1, y2, (low + high) / 2)
}

describe('faultsOf', () => {
  test('passes an ease-out on the drawer curve, 400px over 500ms', () => {
    const clocks = frames(31)
    const xs = clocks.map((clock) => 400 * eased(0.32, 0.72, 0, 1, Math.min(clock / 500, 1)))
    expect(faultsOf(clocks, across(xs))).toEqual([])
  })

  test('finds an icon that goes back on itself, as a sidebar that swaps its layout mid-fold draws them', () => {
    const faults = faultsOf(frames(6), across([30, 112, 70, 40, 20, 14]))
    expect(faults).toEqual([{ how: 'back', axis: 'x', through: [30, 112, 14], over: 164 }])
  })

  test('finds a button that leaps in one frame to where it then glides on from', () => {
    const faults = faultsOf(frames(8), across([185, 107, 95, 80, 60, 40, 20, 6]))
    expect(faults).toEqual([{ how: 'leap', axis: 'x', by: 78, in: 17, times: 6.5 }])
  })

  test('passes the drawer curve over 200ms, as a sidebar folds, its frames a millisecond off', () => {
    const clocks = frames(14).map((clock, at) => clock + (at % 2 === 0 ? 0 : 1.5))
    const xs = clocks.map((clock) => 240 * eased(0.32, 0.72, 0, 1, Math.min(clock / 200, 1)))
    expect(faultsOf(clocks, across(xs))).toEqual([])
  })

  test('finds a leap mid-way, a frame faster than the one before it', () => {
    const faults = faultsOf(frames(8), across([0, 40, 80, 150, 160, 170, 180, 190]))
    expect(faults).toEqual([{ how: 'leap', axis: 'x', by: 70, in: 17, times: 7 }])
  })

  test('passes an ease-out whose first frames were run together, as a busy page drops them', () => {
    const clocks = [0, 17, 50, 67, 83, 100, 117, 133, 150, 167, 183, 200, 217]
    const xs = clocks.map((clock) => 224 * eased(0.32, 0.72, 0, 1, Math.min(clock / 200, 1)))
    expect(faultsOf(clocks, across(xs))).toEqual([])
  })

  test('reads a frame sampled twice once, so an ease-out does not read as a leap', () => {
    const clocks = [0, 16.7, 33.3, 33.3, 50, 66.7, 83.3, 83.3, 100]
    const xs = [0, 40, 70, 70, 90, 100, 106, 106, 108]
    expect(faultsOf(clocks, across(xs))).toEqual([])
  })

  test('passes a spring that overshoots a little and settles', () => {
    expect(faultsOf(frames(6), across([0, 60, 105, 112, 108, 100]))).toEqual([])
  })

  test('passes a halt, as keys stop where the label cutting them off narrows past them', () => {
    const clocks = [0, 33, 50, 67, 83, 100, 117, 133, 150]
    expect(faultsOf(clocks, across([168, 130, 75.5, 37.6, 35.5, 34.5, 33.9, 33.5, 33]))).toEqual([])
  })

  test('passes a halt within a pixel, as a row that scrolls holds at its end while it widens', () => {
    const xs = [907.16, 895, 894.78, 894.84, 891.44, 871, 859.91, 853.33, 849.2]
    expect(faultsOf(frames(9), across(xs))).toEqual([])
  })

  test('finds a leap to where it glides on from slowly at first', () => {
    const faults = faultsOf(frames(7), across([0, 30, 31.5, 36, 48, 66, 80]))
    expect(faults).toEqual([{ how: 'leap', axis: 'x', by: 30, in: 17, times: 20 }])
  })

  test('passes a box that grows with what holds it until it is its widest, within a frame', () => {
    const clocks = [0, 33, 50, 67, 83, 100]
    const boxes = [530, 547.5, 607.2, 623.6, 623.6, 623.6].map((width): Box => [0, 0, width, 30])
    expect(faultsOf(clocks, boxes)).toEqual([])
  })

  test('passes a jump to where it rests, as a change drawn at once', () => {
    expect(faultsOf(frames(5), across([0, 0, 100, 100, 100]))).toEqual([])
  })

  test('judges each stretch the element was drawn in alone, not the gap between', () => {
    const boxes = [...across([0, 10, 20]), null, ...across([300, 310, 320])]
    expect(faultsOf(frames(7), boxes)).toEqual([])
  })

  test('judges what wraps to another line on each line alone, as a state going up beside its title', () => {
    const boxes = [330, 654, 594, 525, 491, 474, 465].map((x, at): Box => [x, at === 0 ? 132 : 109, 6, 6])
    expect(faultsOf(frames(7), boxes)).toEqual([])
  })

  test('judges each axis alone, by its name', () => {
    const boxes = [0, 30, 80, 50, 40].map((height): Box => [0, 0, 100, height])
    expect(faultsOf(frames(5), boxes)).toMatchObject([{ how: 'back', axis: 'height', through: [0, 80, 40] }])
  })
})

describe('drawnFrames', () => {
  test('keeps the first sample of each frame', () => {
    expect(drawnFrames([0, 16, 16, 33, 50, 50, 50])).toEqual([0, 1, 3, 4])
  })
})

describe('stallsOf', () => {
  test('finds each time no frame was drawn for longer than three frames, from the first', () => {
    expect(stallsOf([100, 116, 133, 213, 230, 230, 290], [0, 0, 0, 0, 0, 0, 0])).toEqual([
      { after: 33, lasting: 80 },
      { after: 130, lasting: 60 },
    ])
  })

  test('passes frames drawn every 50ms or sooner', () => {
    expect(stallsOf([0, 50, 100, 116], [0, 0, 0, 0])).toEqual([])
  })

  test('does not count what the watch spent reading the page, nor each reading of one frame', () => {
    expect(stallsOf([0, 17, 17, 83, 100, 200], [2, 20, 25, 2, 2, 2])).toEqual([{ after: 100, lasting: 98 }])
  })
})

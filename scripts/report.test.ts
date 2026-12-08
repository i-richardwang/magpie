import { describe, expect, test } from 'vitest'

import type { Layout } from './probe'
import type { Finding } from './report'
import { collate, listed, misplaced, sides } from './report'

const nothing: Layout = { spills: [], overruns: [], overlaps: [], squashes: [] }

describe('listed', () => {
  test('names one, two, three, then counts the rest', () => {
    expect(listed(['a'])).toBe('"a"')
    expect(listed(['a', 'b'])).toBe('"a" and "b"')
    expect(listed(['a', 'b', 'c'])).toBe('"a", "b" and "c"')
    expect(listed(['a', 'b', 'c', 'd', 'e'])).toBe('"a", "b", "c" and 2 more')
  })
})

describe('sides', () => {
  test('tells each side something stands past, and whose edge it is', () => {
    expect(sides({ left: 2, top: 1 })).toBe('2px past its left, 1px past its top')
    expect(sides({ right: 4.4 }, 'their')).toBe('4.4px past their right')
  })
})

describe('misplaced', () => {
  test('tells the words of boxes drawn alike in one place together, as far as the farthest', () => {
    const layout: Layout = {
      ...nothing,
      spills: [
        { box: 'span.name in "Rows"', words: 'One', how: 'past', past: { right: 3 } },
        { box: 'span.name in "Rows"', words: 'Two', how: 'past', past: { right: 9, bottom: 1 } },
      ],
    }
    expect(misplaced(layout)).toEqual([
      '2 of span.name in "Rows": their words "One" and "Two" stand up to 9px past their right, 1px past their bottom',
    ])
  })

  test('tells words cut off apart by what cuts them, and an ellipsis with nothing to show them whole', () => {
    const layout: Layout = {
      ...nothing,
      spills: [
        { box: 'span.a', words: 'One', how: 'cut', by: 'div.x', past: { right: 5 } },
        { box: 'span.a', words: 'Two', how: 'cut', by: 'div.y', past: { right: 6 } },
        { box: 'span.b', words: 'Three', how: 'ellipsis', past: { right: 40 } },
      ],
    }
    expect(misplaced(layout)).toEqual([
      'span.a: its words "One" are cut off by div.x, standing 5px past its right',
      'span.a: its words "Two" are cut off by div.y, standing 6px past its right',
      'span.b: its words "Three" are cut short with an ellipsis, and nothing shows them whole',
    ])
  })

  test('tells what boxes drawn alike in one place are too small for together, apart from what else they hold', () => {
    const layout: Layout = {
      ...nothing,
      overruns: [
        { box: 'span.cell in "Rows"', drawn: 'span.name', words: 'Weekly numbers', past: { right: 56 } },
        { box: 'span.cell in "Rows"', drawn: 'span.name', words: 'Ad spend', past: { right: 9.7 } },
        { box: 'span.cell in "Rows"', drawn: 'span.tag', words: 'Beta', past: { right: 105 } },
        { box: 'div.footer', drawn: 'svg', words: '', past: { left: 29.1 } },
      ],
    }
    expect(misplaced(layout)).toEqual([
      'span.cell in "Rows" is too small for 2 of the span.name it holds, "Weekly numbers" and "Ad spend", which stand up to 56px past its right',
      'span.cell in "Rows" is too small for span.tag "Beta", which stands 105px past its right',
      'div.footer is too small for svg, which stands 29.1px past its left',
    ])
  })

  test('tells the overlaps of one row in a line, naming the largest', () => {
    const layout: Layout = {
      ...nothing,
      overlaps: [
        { row: 'nav', first: 'a "One"', second: 'a "Two"', width: 4, height: 20 },
        { row: 'nav', first: 'a "Two"', second: 'a "Three"', width: 10, height: 20 },
        { row: 'ul', first: 'li "A"', second: 'li "B"', width: 2, height: 2 },
      ],
    }
    expect(misplaced(layout)).toEqual([
      'nav: 2 pairs of its items are drawn over each other, the most a "Two" and a "Three", 10px by 20px',
      'li "A" and li "B", side by side in ul, are drawn over each other, 2px by 2px',
    ])
  })

  test('tells the squashed items of one scroller in a line, naming the most squashed, and how far it scrolls', () => {
    const layout: Layout = {
      ...nothing,
      squashes: [
        { scroller: 'div.tabs', item: 'button "One"', width: 40, needs: 60, scrolls: 13 },
        { scroller: 'div.tabs', item: 'button "Two"', width: 30, needs: 90, scrolls: 13 },
        { scroller: 'div.track', item: 'button "A"', width: 20, needs: 24, scrolls: 0 },
      ],
    }
    expect(misplaced(layout)).toEqual([
      'div.tabs, which scrolls only 13px: 2 of its items are squashed narrower than they need, the most button "Two", squashed to 30px of the 90px it needs',
      'button "A" is squashed to 20px of the 24px it needs in div.track, which does not scroll',
    ])
  })

  test('finds nothing in a page laid out right', () => {
    expect(misplaced(nothing)).toEqual([])
  })
})

describe('collate', () => {
  const finding = (page: string, scheme: Finding['scheme'], problem = 'wrong') =>
    ({ where: 'wren at 390px', scheme, page, problem }) satisfies Finding

  test('tells a problem found on several pages once, naming the first and counting the rest', () => {
    const pages = ['#/a', '#/b', '#/c', '#/d', '#/e'].map((page) => finding(page, 'light'))
    expect(collate(pages)).toEqual(['wren at 390px, #/a, #/b, #/c and 2 more pages: wrong'])
    expect(collate(pages.slice(0, 4))).toEqual(['wren at 390px, #/a, #/b, #/c and 1 more page: wrong'])
  })

  test("tells what dark finds too as light's, and what dark alone finds as dark's", () => {
    expect(collate([finding('#/a', 'light'), finding('#/a', 'dark')])).toEqual(['wren at 390px, #/a: wrong'])
    expect(collate([finding('#/a', 'dark', 'dim')])).toEqual(['wren at 390px, dark, #/a: dim'])
  })
})

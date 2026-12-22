import { act, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { watchSizes } from '../../../testing/page'
import { useScrollingRow } from './scrolling-row'

/** Lays the page out, as a browser does before it paints. */
let layOut: () => void

/** The row changes size, as the window narrows or widens, and is laid out again. */
let resize: () => void

/** How wide every row is. */
let rowWidth: number

beforeEach(() => {
  ;({ laidOut: layOut, resized: resize } = watchSizes())
  // jsdom lays nothing out, so this stands in for the style.
  rowWidth = 200
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => rowWidth)
})

/** A row of two items, marked while they are more than it shows. */
function Marked() {
  const row = useRef<HTMLDivElement>(null)
  useScrollingRow(row, null)
  return (
    <div ref={row} data-testid="row">
      <span>Draft</span>
      <span>Scheduled</span>
    </div>
  )
}

/** How wide the row's items run, as the style lays them out without the mark and with it. */
let runs = { unmarked: 200, marked: 200 }

const marked = () => screen.getByTestId('row').hasAttribute('data-overflows')

describe('a row marked while its items are more than it shows', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.hasAttribute('data-overflows') ? runs.marked : runs.unmarked
    })
  })

  test('is not marked where its items fit', () => {
    runs = { unmarked: 200, marked: 200 }
    render(<Marked />)
    layOut()
    expect(marked()).toBe(false)
  })

  test('is not marked for a pixel of rounding', () => {
    runs = { unmarked: 201, marked: 201 }
    render(<Marked />)
    layOut()
    expect(marked()).toBe(false)
  })

  test('stays marked where the mark makes its items fit, however often it is asked', () => {
    // Laid out as they are, the items run past the row; marked, the style cuts them to fit it.
    runs = { unmarked: 320, marked: 200 }
    render(<Marked />)
    expect(marked()).toBe(true)
    layOut()
    layOut()
    expect(marked()).toBe(true)
  })

  test('stays unmarked where its items fit as laid out, though marked they would not', () => {
    // A shared row: its items give way to fit it; marked, each would take its whole words.
    runs = { unmarked: 200, marked: 320 }
    render(<Marked />)
    expect(marked()).toBe(false)
    layOut()
    layOut()
    expect(marked()).toBe(false)
  })

  test('is asked again as it changes size', () => {
    runs = { unmarked: 200, marked: 200 }
    render(<Marked />)
    layOut()
    expect(marked()).toBe(false)
    runs = { unmarked: 320, marked: 200 }
    resize()
    expect(marked()).toBe(true)
    runs = { unmarked: 200, marked: 200 }
    resize()
    expect(marked()).toBe(false)
  })

  test('is asked again as its items come and go', async () => {
    runs = { unmarked: 200, marked: 200 }
    render(<Marked />)
    layOut()
    runs = { unmarked: 320, marked: 200 }
    const row = screen.getByTestId('row')
    row.append(row.ownerDocument.createElement('span'))
    // The change is heard once the task that made it is done, and the new item watched.
    await Promise.resolve()
    layOut()
    expect(marked()).toBe(true)
  })
})

/**
 * A row 200 wide whose ends keep 30 clear (its scroll padding), so 140 between them, and items
 * along it, each at `at` from the row's start and `width` wide; the one `chosen` carries the
 * mark.
 */
function Along({ items, chosen }: { items: { at: number; width: number }[]; chosen: number }) {
  const row = useRef<HTMLDivElement>(null)
  const scrolling = useScrollingRow(row, 'data-checked')
  return (
    <div ref={row} {...scrolling} data-testid="row" style={{ scrollPaddingLeft: 30, scrollPaddingRight: 30 }}>
      {items.map((item, index) => (
        <button
          key={item.at}
          type="button"
          data-at={item.at}
          data-width={item.width}
          data-checked={index === chosen ? '' : undefined}
        >
          {index}
        </button>
      ))}
    </div>
  )
}

const scrolled = () => screen.getByTestId('row').scrollLeft

/** The first item, standing between the row's ends as it is first drawn. */
const FIRST = { at: 30, width: 100 }

describe('an item brought into view in a row that scrolls', () => {
  beforeEach(() => {
    // The row stands at the window's start; an item where the row's scroll has moved it.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const row = screen.getByTestId('row')
      if (this === row) return new DOMRect(0, 0, rowWidth, 32)
      const at = Number((this as HTMLElement).dataset.at)
      return new DOMRect(at - row.scrollLeft, 0, Number((this as HTMLElement).dataset.width), 32)
    })
  })

  test('that fits between its ends is scrolled the least that brings it whole between them', () => {
    render(<Along items={[FIRST, { at: 300, width: 100 }]} chosen={1} />)
    // Its end at 400 is brought to 170, the row's end less 30.
    expect(scrolled()).toBe(230)
  })

  test("wider than the room between its ends stands in the row's middle", () => {
    render(<Along items={[FIRST, { at: 300, width: 160 }]} chosen={1} />)
    // Its middle at 380 is brought to 100: it stands 20 in from either end, not 30 in from one.
    expect(scrolled()).toBe(280)
  })

  test('is kept there as the row narrows, before the row is painted narrower', () => {
    render(<Along items={[FIRST, { at: 300, width: 100 }]} chosen={1} />)
    rowWidth = 180
    // Not waiting on React to draw again, which it may do a frame later.
    resize()
    expect(scrolled()).toBe(250)
  })

  test('reached by the keyboard is brought into view as the chosen one is', () => {
    render(<Along items={[FIRST, { at: 300, width: 160 }]} chosen={0} />)
    expect(scrolled()).toBe(0)
    act(() => screen.getByRole('button', { name: '1' }).focus())
    expect(scrolled()).toBe(280)
  })
})

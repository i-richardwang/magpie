import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { watchSizes } from '../../../testing/page'
import { useSteadyHeight } from './steady-height'

/** A part of the page showing `view`, held steady across a change of it. */
function Part({ view }: { view: string }) {
  const ref = useSteadyHeight<HTMLDivElement>(view)
  return (
    <div ref={ref} data-testid="part">
      <p>{view}</p>
    </div>
  )
}

/** A part drawn only once it has something to show, as a table's rows are, held across a change of page. */
function Rows({ page, loaded = page !== null }: { page: string | null; loaded?: boolean }) {
  const ref = useSteadyHeight<HTMLDivElement>(page)
  if (!loaded) return <p>Nothing yet</p>
  return (
    <div ref={ref} data-testid="part">
      <p>{page}</p>
    </div>
  )
}

/** Lays the page out, as a browser does before it paints. */
let layOut: () => void

/** What the part holds grows or shrinks, and is laid out again. */
let resize: () => void

/** Puts what everything holds `bottom` pixels down the viewport, which is 768 tall. */
const endsAt = (bottom: number) =>
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 0, bottom))

describe('a part held at its height across a switch', () => {
  beforeEach(() => {
    // jsdom lays nothing out: the part is 400 tall, and its size is reported once it is laid out.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(400)
    ;({ laidOut: layOut, resized: resize } = watchSizes())
    vi.stubGlobal('innerHeight', 768)
  })

  test('stays as tall as it was when what it shows is switched', () => {
    const { rerender } = render(<Part view="Page 1" />)
    layOut()
    expect(screen.getByTestId('part').style.minHeight).toBe('')
    rerender(<Part view="Page 2" />)
    expect(screen.getByTestId('part').style.minHeight).toBe('400px')
  })

  test('is held where it was drawn only once it had something to show', () => {
    const { rerender } = render(<Rows page={null} />)
    rerender(<Rows page="Page 1" />)
    expect(screen.getByTestId('part').style.minHeight).toBe('')
    layOut()
    rerender(<Rows page="Page 2" />)
    expect(screen.getByTestId('part').style.minHeight).toBe('400px')
  })

  test('is held where it was drawn, once it had something to show, while what it shows stayed the same', () => {
    const { rerender } = render(<Rows page="Page 1" loaded={false} />)
    rerender(<Rows page="Page 1" />)
    layOut()
    rerender(<Rows page="Page 2" />)
    expect(screen.getByTestId('part').style.minHeight).toBe('400px')
  })

  test('is not held while what it shows stays the same', () => {
    const { rerender } = render(<Part view="Page 1" />)
    layOut()
    rerender(<Part view="Page 1" />)
    expect(screen.getByTestId('part').style.minHeight).toBe('')
  })

  test('lets the space go once what it holds is scrolled out of view below the edge', () => {
    endsAt(300)
    const { rerender } = render(<Part view="Page 1" />)
    layOut()
    rerender(<Part view="Page 2" />)
    const part = screen.getByTestId('part')
    fireEvent.scroll(document)
    expect(part.style.minHeight).toBe('400px')
    endsAt(900)
    fireEvent.scroll(document)
    expect(part.style.minHeight).toBe('')
  })

  test('says it keeps room for as long as what it holds ends short of its foot', async () => {
    // The part ends 400 down the viewport, and what it holds where `content` says.
    let content = 400
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return new DOMRect(0, 0, 0, this.matches('p') ? content : 400)
    })
    const { rerender } = render(<Part view="Page 1" />)
    layOut()
    const part = screen.getByTestId('part')
    rerender(<Part view="Page 2" />)
    expect(part.hasAttribute('data-room')).toBe(false)
    content = 150
    part.replaceChildren(document.createElement('p'))
    // What is put in is watched once the page hears of it.
    await Promise.resolve()
    layOut()
    expect(part.hasAttribute('data-room')).toBe(true)
    content = 400
    resize()
    expect(part.hasAttribute('data-room')).toBe(false)
  })

  test('lets it go at once where what it holds already ends below the edge', () => {
    endsAt(900)
    const { rerender } = render(<Part view="Page 1" />)
    layOut()
    rerender(<Part view="Page 2" />)
    expect(screen.getByTestId('part').style.minHeight).toBe('')
  })
})

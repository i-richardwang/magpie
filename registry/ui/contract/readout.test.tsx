import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'
import { usePointerReadout } from './readout'

const ROWS = [
  { id: 'north', label: 'North', color: 'teal', value: '84,210' },
  { id: 'south', label: 'South', color: 'gold', value: '41,903', dimmed: true },
  { id: 'west', label: 'West', value: '12,488' },
]

describe.each(EACH_STYLE)('a Readout drawn by %s', (_, { Readout, UiProvider }) => {
  test('says what the point is and a row to each series, in the order given', () => {
    const { container } = render(
      <div style={{ position: 'relative' }}>
        <Readout open anchor={{ x: 40, y: 40 }} title="11-02" rows={ROWS} />
      </div>,
    )
    expect(screen.getByText('11-02')).toBeTruthy()
    const text = container.textContent ?? ''
    const at = ROWS.flatMap((row) => [text.indexOf(row.label), text.indexOf(row.value)])
    expect(at.every((each) => each >= 0)).toBe(true)
    expect([...at].sort((a, b) => a - b)).toEqual(at)
  })

  test('says the rows added up, in the words the app gives', () => {
    render(
      <UiProvider labels={CHINESE}>
        <div style={{ position: 'relative' }}>
          <Readout open anchor={{ x: 40, y: 40 }} title="11-02" rows={ROWS} total="138,601" />
        </div>
      </UiProvider>,
    )
    expect(screen.getByText(CHINESE.total)).toBeTruthy()
    expect(screen.getByText('138,601')).toBeTruthy()
  })

  test('goes once it is closed', async () => {
    const { rerender } = render(<Readout open anchor={{ x: 40, y: 40 }} title="11-02" rows={ROWS} />)
    rerender(<Readout open={false} anchor={{ x: 40, y: 40 }} title="11-02" rows={ROWS} />)
    await waitFor(() => expect(screen.queryByText('11-02')).toBeNull())
  })
})

/** A drawing that says what the pointer is on, and the last thing it read. */
function Drawing() {
  const { shown, last, handlers } = usePointerReadout((event) => (event.clientX > 50 ? 'right' : 'left'))
  return (
    <>
      <div data-testid="drawing" {...handlers} />
      <p>
        {shown ?? 'nothing'} / {last ?? 'none'}
      </p>
    </>
  )
}

describe('usePointerReadout', () => {
  test('reads out what the pointer is on, and keeps the last after it leaves', () => {
    render(<Drawing />)
    const drawing = screen.getByTestId('drawing')
    fireEvent.pointerMove(drawing, { clientX: 80 })
    expect(screen.getByText('right / right')).toBeTruthy()
    fireEvent.pointerLeave(drawing, { pointerType: 'mouse' })
    expect(screen.getByText('nothing / right')).toBeTruthy()
  })

  test('a finger leaves it up after it lifts, until it taps outside the drawing', () => {
    render(<Drawing />)
    const drawing = screen.getByTestId('drawing')
    fireEvent.pointerDown(drawing, { clientX: 10, pointerType: 'touch' })
    fireEvent.pointerLeave(drawing, { pointerType: 'touch' })
    expect(screen.getByText('left / left')).toBeTruthy()
    act(() => {
      document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    })
    expect(screen.getByText('nothing / left')).toBeTruthy()
  })
})

function Grid({ days }: { days: string[] }) {
  const { shown, handlers } = usePointerReadout(
    () => 'Saturday',
    (day) => days.includes(day),
  )
  return (
    <div data-testid="grid" {...handlers}>
      {shown ?? 'nothing'}
    </div>
  )
}

test('a touch on a point that leaves the drawing never reappears when the point returns', () => {
  const { rerender } = render(<Grid days={['Friday', 'Saturday']} />)
  const grid = screen.getByTestId('grid')
  fireEvent.pointerDown(grid, { pointerType: 'touch' })
  rerender(<Grid days={['Saturday', 'Sunday']} />)
  expect(grid.textContent).toBe('Saturday')
  rerender(<Grid days={['Sunday']} />)
  expect(grid.textContent).toBe('nothing')
  rerender(<Grid days={['Saturday']} />)
  expect(grid.textContent).toBe('nothing')
})

import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test } from 'vitest'

import { ColorPicker } from './color'

const COLORS = ['red', 'gold', 'green', 'teal', 'blue', 'purple', 'pink']

function Owner({ colors = COLORS }: { colors?: string[] }) {
  const [chosen, setChosen] = useState('red')
  return (
    <ColorPicker
      aria-label="Colour"
      value={chosen}
      onValueChange={setChosen}
      options={colors.map((color) => ({ value: color, label: color, color }))}
    />
  )
}

const cell = (name: string) => screen.getByRole('radio', { name })

/** How far a colour's ball sits from the lens's middle, to a tenth of a pixel. */
const offset = (name: string) =>
  [cell(name).style.left, cell(name).style.top].map((value) => {
    const [, sign, distance] = /([+-]) (-?[\d.]+)px/.exec(value)!
    return (Math.round(Number(distance) * 10) / 10) * (sign === '-' ? -1 : 1)
  }) as [number, number]

const fromMiddle = (name: string) => Math.round(Math.hypot(...offset(name)) * 10) / 10

describe('a laper ColorPicker', () => {
  test('names on its pill what it sets and the colour chosen, and chooses a ball pressed, closing the lens', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    await user.click(screen.getByRole('button', { name: 'Colour: red' }))
    expect(COLORS.filter((name) => cell(name).getAttribute('aria-checked') === 'true')).toEqual(['red'])

    await user.click(cell('teal'))
    await waitFor(() => expect(screen.queryByRole('radio', { name: 'teal' })).toBeNull())
    expect(screen.getByRole('button', { name: 'Colour: teal' })).toBeTruthy()
  })

  test('lays seven colours out as the honeycomb’s first ring: one in the middle, six round it a neighbour away', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    await user.click(screen.getByRole('button', { name: 'Colour: red' }))
    expect(COLORS.map(fromMiddle)).toEqual([0, 31.2, 31.2, 31.2, 31.2, 31.2, 31.2])
    expect(offset('gold')).toEqual([0, -31.2])
  })

  test('lays more colours on into the honeycomb’s second ring, clockwise from its top, a neighbour apart', async () => {
    const user = userEvent.setup()
    const colors = [...COLORS, 'cyan', 'plum']
    render(<Owner colors={colors} />)
    await user.click(screen.getByRole('button', { name: 'Colour: red' }))
    expect(colors.map(fromMiddle)).toEqual([0, ...Array(6).fill(31.2), 62.4, 54])
    expect(offset('cyan')).toEqual([0, -62.4])
    const [gold, plum] = [offset('gold'), offset('plum')]
    expect(Math.round(Math.hypot(plum[0] - gold[0], plum[1] - gold[1]) * 10) / 10).toBe(31.2)
  })

  test('closes the lens on Escape, leaving the colour as it was', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    await user.click(screen.getByRole('button', { name: 'Colour: red' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('radio', { name: 'teal' })).toBeNull())
    expect(screen.getByRole('button', { name: 'Colour: red' })).toBeTruthy()
  })

  test('chooses as the arrow keys move, leaving the lens open, and closes it on Enter on the colour chosen', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    await user.click(screen.getByRole('button', { name: 'Colour: red' }))
    await waitFor(() => expect(document.activeElement).toBe(cell('red')))
    await user.keyboard('{ArrowRight}')
    expect(cell('gold').getAttribute('aria-checked')).toBe('true')
    await user.keyboard('{Enter}')
    await waitFor(() => expect(screen.queryByRole('radio', { name: 'gold' })).toBeNull())
    expect(screen.getByRole('button', { name: 'Colour: gold' })).toBeTruthy()
  })
})

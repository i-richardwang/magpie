import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../testing/styles'
import { EACH_STYLE } from '../../../testing/styles'
import type { SegmentedProps } from './segmented'

afterEach(cleanup)

const PERIODS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month', disabled: true },
  { value: 'year', label: 'Year' },
]

const isChecked = (label: string) => screen.getByRole('radio', { name: label }).getAttribute('aria-checked')

/** A style's Segmented as an app holds one: what it reports becomes what it shows. */
function Held(props: SegmentedProps & { Segmented: Style['Segmented'] }) {
  const { Segmented, onValueChange, ...rest } = props
  const [value, setValue] = useState(rest.value)
  return (
    <Segmented
      {...rest}
      value={value}
      onValueChange={(next) => {
        onValueChange(next)
        setValue(next)
      }}
    />
  )
}

describe.each(EACH_STYLE)('a Segmented drawn by %s', (_, { Segmented }) => {
  test('is a radio group found by its name, each option a radio found by its label', () => {
    render(<Segmented aria-label="Period" value="day" onValueChange={() => {}} options={PERIODS} />)
    const group = screen.getByRole('radiogroup', { name: 'Period' })
    for (const { label } of PERIODS) {
      expect(group.contains(screen.getByRole('radio', { name: label }))).toBe(true)
    }
  })

  test('shows the chosen option checked, and the others not', () => {
    render(<Segmented aria-label="Period" value="week" onValueChange={() => {}} options={PERIODS} />)
    expect(isChecked('Week')).toBe('true')
    for (const label of ['Day', 'Month', 'Year']) expect(isChecked(label)).toBe('false')
  })

  test('reports the value of another option pressed, once, and shows what the app holds until it changes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(
      <Segmented aria-label="Period" value="day" onValueChange={onValueChange} options={PERIODS} />,
    )
    await user.click(screen.getByRole('radio', { name: 'Year' }))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange.mock.lastCall?.[0]).toBe('year')
    expect(isChecked('Day')).toBe('true')
    rerender(<Segmented aria-label="Period" value="year" onValueChange={onValueChange} options={PERIODS} />)
    expect(isChecked('Year')).toBe('true')
    expect(isChecked('Day')).toBe('false')
  })

  test('reports nothing when the chosen option is pressed, which stays chosen', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Segmented aria-label="Period" value="day" onValueChange={onValueChange} options={PERIODS} />)
    await user.click(screen.getByRole('radio', { name: 'Day' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(isChecked('Day')).toBe('true')
  })

  test('takes no press on a disabled option', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(<Segmented aria-label="Period" value="day" onValueChange={onValueChange} options={PERIODS} />)
    await user.click(screen.getByRole('radio', { name: 'Month' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(isChecked('Month')).toBe('false')
  })

  test('is one stop for Tab, which lands on the chosen option', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Segmented aria-label="Period" value="week" onValueChange={() => {}} options={PERIODS} />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Week' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test('moves to the next option by the arrow keys and chooses it, passing over a disabled one', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Held Segmented={Segmented} aria-label="Period" value="day" onValueChange={onValueChange} options={PERIODS} />,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Week' }))
    expect(isChecked('Week')).toBe('true')
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Year' }))
    expect(isChecked('Year')).toBe('true')
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Week' }))
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['week', 'year', 'week'])
  })

  test('shows the icon an option is given', () => {
    render(
      <Segmented
        aria-label="View"
        value="list"
        onValueChange={() => {}}
        options={[
          { value: 'list', label: 'List', icon: <svg data-testid="list-icon" /> },
          { value: 'grid', label: 'Grid' },
        ]}
      />,
    )
    expect(screen.getByRole('radio', { name: 'List' }).contains(screen.getByTestId('list-icon'))).toBe(true)
  })
})

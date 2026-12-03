import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { descriptionOf, gone } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'
import { CHINESE } from './labels-zh'

beforeEach(() => {
  // Today is a fixed day: only the clock is made up, every timer runs as it would.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 10, 18, 10, 0))
})

const trigger = (name = 'Shoot day') => screen.getByRole('combobox', { name })
const calendar = () => screen.findByRole('dialog', { name: 'Pick a date' })
const day = (name: string) => screen.getByRole('button', { name })
/** Waits for the focus to be on the day of this name. */
const focusedOn = (name: string) => waitFor(() => expect(document.activeElement).toBe(day(name)))
/** An owner as an app's are: it holds the day, and shows it. */
function Owner(props: { DatePicker: Style['DatePicker'] }) {
  const { DatePicker } = props
  const [value, setValue] = useState<string | null>('2026-11-12')
  return (
    <>
      <DatePicker aria-label="Shoot day" value={value} onValueChange={setValue} />
      <output>{value}</output>
    </>
  )
}

describe.each(EACH_STYLE)('a DatePicker drawn by %s', (_, { DatePicker, Field, UiProvider }) => {
  test('is a combobox reading as the day chosen, or the placeholder', () => {
    const { unmount } = render(<DatePicker aria-label="Shoot day" defaultValue="2026-11-12" />)
    expect(trigger().textContent).toMatch(/2026/)
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    unmount()
    render(<DatePicker aria-label="Shoot day" />)
    expect(trigger().textContent).toContain('Pick a date')
    render(<DatePicker aria-label="Wrap day" placeholder="Choose the last day" />)
    expect(trigger('Wrap day').textContent).toContain('Choose the last day')
  })

  test('opens a calendar on the day chosen, with the focus on it', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Shoot day" defaultValue="2026-12-03" />)
    await user.click(trigger())
    const dialog = await calendar()
    expect(within(dialog).getByRole('grid', { name: 'December 2026' })).toBeTruthy()
    await focusedOn('Thursday, December 3, 2026')
    expect(day('Thursday, December 3, 2026').closest('[role="gridcell"]')?.getAttribute('aria-selected')).toBe('true')
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
  })

  test('opens on today where no day is chosen, and says which day is today', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Shoot day" />)
    await user.click(trigger())
    await calendar()
    await focusedOn('Wednesday, November 18, 2026')
    expect(day('Wednesday, November 18, 2026').getAttribute('aria-current')).toBe('date')
    expect(screen.getAllByRole('columnheader').map((each) => each.textContent)).toEqual([
      'Su',
      'Mo',
      'Tu',
      'We',
      'Th',
      'Fr',
      'Sa',
    ])
  })

  test('moves by a day, a week, a month and a year, and to the week’s ends, by the keys', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Shoot day" />)
    await user.click(trigger())
    await focusedOn('Wednesday, November 18, 2026')
    await user.keyboard('{ArrowRight}')
    await focusedOn('Thursday, November 19, 2026')
    await user.keyboard('{ArrowDown}')
    await focusedOn('Thursday, November 26, 2026')
    await user.keyboard('{ArrowLeft}{ArrowUp}')
    await focusedOn('Wednesday, November 18, 2026')
    await user.keyboard('{Home}')
    await focusedOn('Sunday, November 15, 2026')
    await user.keyboard('{End}')
    await focusedOn('Saturday, November 21, 2026')
    await user.keyboard('{PageDown}')
    await focusedOn('Monday, December 21, 2026')
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeTruthy()
    await user.keyboard('{Shift>}{PageUp}{/Shift}')
    await focusedOn('Sunday, December 21, 2025')
    await user.keyboard('{PageUp}')
    await focusedOn('Friday, November 21, 2025')
  })

  test('shows every month in six weeks, the days either side filling them', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Shoot day" defaultValue="2026-02-12" />)
    await user.click(trigger())
    const dialog = await calendar()
    // February 2026 spans four weeks from a Sunday: two of March's fill the six.
    expect(day('Sunday, February 1, 2026')).toBeTruthy()
    expect(day('Saturday, March 14, 2026')).toBeTruthy()
    // March spans five weeks, August six.
    for (const month of ['February', 'March', 'April', 'May', 'June', 'July', 'August']) {
      const grid = within(dialog).getByRole('grid', { name: `${month} 2026` })
      expect(within(grid).getAllByRole('gridcell')).toHaveLength(42)
      await user.click(within(dialog).getByRole('button', { name: 'Next month' }))
    }
  })

  test('chooses a day of the next month pressed where it stands, turning no page under the pointer', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" defaultValue="2026-02-12" onValueChange={onValueChange} />)
    await user.click(trigger())
    const dialog = await calendar()
    // Pressed, it takes the focus, as a button does in Chrome, before it is released.
    await user.pointer({ keys: '[MouseLeft>]', target: day('Saturday, March 7, 2026') })
    expect(document.activeElement).toBe(day('Saturday, March 7, 2026'))
    expect(within(dialog).getByRole('grid', { name: 'February 2026' })).toBeTruthy()
    await user.pointer({ keys: '[/MouseLeft]', target: day('Saturday, March 7, 2026') })
    expect(onValueChange).toHaveBeenCalledWith('2026-03-07')
    await gone('dialog')
  })

  test('has one stop for Tab in its grid', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Shoot day" />)
    await user.click(trigger())
    const grid = within(await calendar()).getByRole('grid')
    const stops = within(grid)
      .getAllByRole('button')
      .filter((each) => each.tabIndex === 0)
    expect(stops).toEqual([day('Wednesday, November 18, 2026')])
  })

  test('chooses the day the keys are on with Enter, closes, and gives the focus back', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" onValueChange={onValueChange} />)
    await user.click(trigger())
    await focusedOn('Wednesday, November 18, 2026')
    await user.keyboard('{ArrowRight}{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('2026-11-19')
    await gone('dialog')
    expect(document.activeElement).toBe(trigger())
  })

  test('chooses a day pressed, written as a date input writes it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" onValueChange={onValueChange} />)
    await user.click(trigger())
    await calendar()
    await user.click(day('Thursday, November 5, 2026'))
    expect(onValueChange).toHaveBeenCalledWith('2026-11-05')
    await gone('dialog')
  })

  test('closes on Escape with nothing chosen', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" defaultValue="2026-11-12" onValueChange={onValueChange} />)
    await user.click(trigger())
    await focusedOn('Thursday, November 12, 2026')
    await user.keyboard('{ArrowRight}{Escape}')
    await gone('dialog')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(trigger())
  })

  test('chooses today from its Today', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" defaultValue="2026-10-02" onValueChange={onValueChange} />)
    await user.click(trigger())
    await user.click(within(await calendar()).getByRole('button', { name: 'Today' }))
    expect(onValueChange).toHaveBeenCalledWith('2026-11-18')
  })

  test('shows the days out of bounds and takes none of them, nor lets the keys reach them', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Shoot day"
        min="2026-11-20"
        max="2026-11-24"
        defaultValue="2026-11-21"
        onValueChange={onValueChange}
      />,
    )
    await user.click(trigger())
    await focusedOn('Saturday, November 21, 2026')
    expect((day('Thursday, November 19, 2026') as HTMLButtonElement).disabled).toBe(true)
    expect((day('Wednesday, November 25, 2026') as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Today' }) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Next month' }) as HTMLButtonElement).disabled).toBe(true)
    await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}')
    await focusedOn('Friday, November 20, 2026')
    await user.keyboard('{ArrowDown}')
    await focusedOn('Tuesday, November 24, 2026')
    await user.click(day('Wednesday, November 25, 2026'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" value="2026-11-12" onValueChange={onValueChange} />)
    await user.click(trigger())
    await user.click(await screen.findByRole('button', { name: 'Friday, November 13, 2026' }))
    expect(onValueChange).toHaveBeenCalledWith('2026-11-13')
    await user.click(trigger())
    await focusedOn('Thursday, November 12, 2026')
  })

  test('is emptied by Backspace on the trigger, and by its clear, where it may be', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { unmount } = render(
      <DatePicker aria-label="Shoot day" clearable defaultValue="2026-11-12" onValueChange={onValueChange} />,
    )
    trigger().focus()
    await user.keyboard('{Backspace}')
    expect(onValueChange).toHaveBeenLastCalledWith(null)
    expect(trigger().textContent).toContain('Pick a date')
    unmount()
    onValueChange.mockClear()
    render(<DatePicker aria-label="Shoot day" clearable defaultValue="2026-11-12" onValueChange={onValueChange} />)
    await user.click(trigger())
    await calendar()
    await user.click(screen.getAllByRole('button', { name: 'Clear' })[0] as HTMLElement)
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  test('offers no clear unless asked', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<DatePicker aria-label="Shoot day" defaultValue="2026-11-12" onValueChange={onValueChange} />)
    trigger().focus()
    await user.keyboard('{Backspace}')
    expect(onValueChange).not.toHaveBeenCalled()
    await user.click(trigger())
    await calendar()
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
  })

  test('opens nothing while disabled', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Shoot day" disabled />)
    await user.click(trigger())
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.tab()
    expect(document.activeElement).not.toBe(trigger())
  })

  test('is named by its field, described by its hint, and wrong once the field finds it so', () => {
    render(
      <Field label="Shoot day" hint="The first day on location" error="Pick a weekday">
        <DatePicker defaultValue="2026-11-14" />
      </Field>,
    )
    const control = trigger()
    expect(control.getAttribute('aria-invalid')).toBe('true')
    const described = descriptionOf(control)
    expect(described).toContain('The first day on location')
    expect(described).toContain('Pick a weekday')
  })

  test('is checked as it is left, not as its calendar takes the focus', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Field label="Shoot day" validate={(value) => (value ? null : 'Choose a day')}>
          <DatePicker />
        </Field>
        <button type="button">After</button>
      </>,
    )
    await user.click(trigger())
    await focusedOn('Wednesday, November 18, 2026')
    expect(trigger().getAttribute('aria-invalid')).toBeNull()
    await user.keyboard('{Escape}')
    await gone('dialog')
    await user.tab()
    await waitFor(() => expect(trigger().getAttribute('aria-invalid')).toBe('true'))
    await user.click(trigger())
    await user.click(await screen.findByRole('button', { name: 'Friday, November 20, 2026' }))
    await waitFor(() => expect(trigger().getAttribute('aria-invalid')).toBeNull())
  })

  test('focuses its trigger when its field’s label is pressed, and opens nothing', async () => {
    const user = userEvent.setup()
    render(
      <Field label="Shoot day">
        <DatePicker />
      </Field>,
    )
    await user.click(screen.getByText('Shoot day'))
    expect(document.activeElement).toBe(trigger())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('sends the day with a form, under its name', () => {
    const { container } = render(
      <form>
        <DatePicker aria-label="Shoot day" name="day" defaultValue="2026-11-12" />
      </form>,
    )
    const form = container.querySelector('form')
    expect(form && new FormData(form).get('day')).toBe('2026-11-12')
  })

  test('writes its month and weekdays in the app’s language, its week from the language’s first day', async () => {
    const user = userEvent.setup()
    render(
      <UiProvider labels={CHINESE}>
        <DatePicker aria-label="拍摄日" />
      </UiProvider>,
    )
    await user.click(trigger('拍摄日'))
    const dialog = await screen.findByRole('dialog', { name: '选择日期' })
    expect(within(dialog).getByRole('grid', { name: '2026年11月' })).toBeTruthy()
    expect(within(dialog).getAllByRole('columnheader')[0]?.textContent).toBe('一')
    expect(within(dialog).getByRole('button', { name: '今天' })).toBeTruthy()
  })

  test('keeps an owner’s day as it changes', async () => {
    const user = userEvent.setup()
    render(<Owner DatePicker={DatePicker} />)
    await user.click(trigger())
    await focusedOn('Thursday, November 12, 2026')
    await user.keyboard('{PageDown}{Enter}')
    expect(screen.getByRole('status').textContent).toBe('2026-12-12')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { pressOverWindow } from '../../../testing/modal'
import { gone, highlighted } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'

const TEAMS = [
  { value: 'design', label: 'Design' },
  { value: 'research', label: 'Research' },
  { value: 'sales', label: 'Sales', disabled: true },
  { value: 'support', label: 'Support' },
]

const trigger = (name = 'Team') => screen.getByRole('combobox', { name })
/** The list, once it has opened. */
const list = () => screen.findByRole('listbox')
/** Waits for the keyboard to be on the option of this label, which the list focuses. */
const chosenByKeys = (label: string) => highlighted(label, { focused: true })

describe.each(EACH_STYLE)('a Select drawn by %s', (_, { Select, Field }) => {
  test('is found by its name, and shows the chosen option by its label', () => {
    render(<Select aria-label="Team" value="research" options={TEAMS} />)
    expect(trigger().textContent).toContain('Research')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
  })

  test('keeps numbers and strings distinct, including when they look alike', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(
      <Select<string | number>
        aria-label="Team"
        defaultValue="0"
        onValueChange={change}
        options={[
          { value: 0, label: 'Numeric zero' },
          { value: '0', label: 'Text zero' },
        ]}
      />,
    )
    expect(trigger().textContent).toContain('Text zero')
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Numeric zero' }))
    expect(change).toHaveBeenCalledExactlyOnceWith(0)
    expect(trigger().textContent).toContain('Numeric zero')
  })

  test('is named by the label of the field it is in', () => {
    render(
      <Field label="Team">
        <Select options={TEAMS} defaultValue="design" />
      </Field>,
    )
    expect(trigger().textContent).toContain('Design')
  })

  test('shows its placeholder while nothing is chosen, and the label in its place once something is', async () => {
    const user = userEvent.setup()
    render(<Select aria-label="Team" placeholder="Choose a team" options={TEAMS} />)
    expect(trigger().textContent).toContain('Choose a team')
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Support' }))
    expect(trigger().textContent).toContain('Support')
    expect(trigger().textContent).not.toContain('Choose a team')
  })

  test('shows the label of an option standing for none while nothing is chosen', () => {
    const anyTeam = [{ value: null, label: 'Any team' }, ...TEAMS]
    render(<Select aria-label="Team" placeholder="Choose a team" value={null} options={anyTeam} />)
    expect(trigger().textContent).toContain('Any team')
  })

  test('opens on a press into a list of its options, the chosen one selected', async () => {
    const user = userEvent.setup()
    render(<Select aria-label="Team" value="research" options={TEAMS} />)
    await user.click(trigger())
    const listbox = await list()
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    for (const { label } of TEAMS) {
      expect(listbox.contains(screen.getByRole('option', { name: label }))).toBe(true)
    }
    expect(screen.getByRole('option', { name: 'Research' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('option', { name: 'Design' }).getAttribute('aria-selected')).toBe('false')
  })

  test.each(['{Enter}', ' ', '{ArrowDown}'])('opens from the keyboard on %s', async (key) => {
    const user = userEvent.setup()
    render(<Select aria-label="Team" value="design" options={TEAMS} />)
    await user.tab()
    expect(document.activeElement).toBe(trigger())
    await user.keyboard(key)
    await list()
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
  })

  test('reports the value of the option chosen, once, and closes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select aria-label="Team" value="design" onValueChange={onValueChange} options={TEAMS} />)
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Support' }))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange.mock.lastCall?.[0]).toBe('support')
    await gone('listbox')
  })

  test('closes on Escape with nothing changed, the focus back on its trigger', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select aria-label="Team" value="design" onValueChange={onValueChange} options={TEAMS} />)
    await user.click(trigger())
    await chosenByKeys('Design')
    await user.keyboard('{ArrowDown}')
    await chosenByKeys('Research')
    await user.keyboard('{Escape}')
    await gone('listbox')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger().textContent).toContain('Design')
    expect(document.activeElement).toBe(trigger())
  })

  test('is modal while open: a press outside only closes it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select aria-label="Team" value="design" onValueChange={onValueChange} options={TEAMS} />)
    await user.click(trigger())
    await list()
    await pressOverWindow(user)
    await gone('listbox')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger().textContent).toContain('Design')
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(
      <Select aria-label="Team" value="design" onValueChange={onValueChange} options={TEAMS} />,
    )
    await user.click(trigger())
    await user.click(await screen.findByRole('option', { name: 'Support' }))
    expect(trigger().textContent).toContain('Design')
    rerender(<Select aria-label="Team" value="support" onValueChange={onValueChange} options={TEAMS} />)
    expect(trigger().textContent).toContain('Support')
  })

  test('is chosen from by the keyboard, which reaches a disabled option and cannot choose it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select aria-label="Team" defaultValue="research" onValueChange={onValueChange} options={TEAMS} />)
    await user.tab()
    await user.keyboard('{Enter}')
    await list()
    await chosenByKeys('Research')
    await user.keyboard('{ArrowDown}')
    await chosenByKeys('Sales')
    await user.keyboard('{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    await user.keyboard('{ArrowDown}')
    await chosenByKeys('Support')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['support'])
    await gone('listbox')
    expect(trigger().textContent).toContain('Support')
  })

  test('moves to an option by its first letters', async () => {
    const user = userEvent.setup()
    render(<Select aria-label="Team" defaultValue="design" options={TEAMS} />)
    await user.tab()
    await user.keyboard('{Enter}')
    await list()
    await chosenByKeys('Design')
    await user.keyboard('su')
    await chosenByKeys('Support')
  })

  test('takes no press on a disabled option', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Select aria-label="Team" value="design" onValueChange={onValueChange} options={TEAMS} />)
    await user.click(trigger())
    const sales = await screen.findByRole('option', { name: 'Sales' })
    expect(sales.getAttribute('aria-disabled')).toBe('true')
    await user.click(sales)
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger().textContent).toContain('Design')
  })

  test('does not open while disabled, and is passed over by Tab', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Select aria-label="Team" value="design" disabled options={TEAMS} />
        <button type="button">After</button>
      </>,
    )
    await user.click(trigger())
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test('sends the chosen value with a form, under its name', () => {
    const { container } = render(
      <form>
        <Select aria-label="Team" name="team" defaultValue="research" options={TEAMS} />
        <Select aria-label="Score" name="score" defaultValue={0} options={[{ value: 0, label: 'Zero' }]} />
      </form>,
    )
    const form = container.querySelector('form')
    expect(form && new FormData(form).get('team')).toBe('research')
    expect(form && new FormData(form).get('score')).toBe('0')
  })

  test('is placed by the class it is given', () => {
    const { container } = render(<Select aria-label="Team" className="w-40" options={TEAMS} />)
    expect(container.querySelector('.w-40')?.contains(trigger())).toBe(true)
  })
})

import { Field } from '@base-ui/react/field'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { descriptionOf } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

describe.each(EACH_STYLE)('a NumberField drawn by %s', (_, { NumberField, UiProvider }) => {
  test('is a text box said to be a number field, reporting the number typed, and nothing once it is emptied', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<NumberField aria-label="Seats" onValueChange={onValueChange} />)
    const input = screen.getByRole('textbox', { name: 'Seats' })
    expect(input.getAttribute('aria-roledescription')).toBe('Number field')
    await user.type(input, '42')
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual([4, 42])
    await user.clear(input)
    expect(onValueChange.mock.lastCall?.[0]).toBeNull()
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<NumberField aria-label="Seats" value={5} onValueChange={onValueChange} />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Seats' })
    await user.click(input)
    await user.keyboard('{ArrowUp}')
    expect(onValueChange.mock.lastCall?.[0]).toBe(6)
    expect(input.value).toBe('5')
  })

  test('steps by its step with the arrow keys, and no further than its ends', async () => {
    const user = userEvent.setup()
    render(<NumberField aria-label="Seats" defaultValue={5} step={5} min={0} max={10} />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Seats' })
    await user.click(input)
    await user.keyboard('{ArrowUp}')
    expect(input.value).toBe('10')
    await user.keyboard('{ArrowUp}')
    expect(input.value).toBe('10')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(input.value).toBe('0')
  })

  test('brings a value typed past either end back to it as it is left', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<NumberField aria-label="Seats" min={1} max={100} onValueChange={onValueChange} />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Seats' })
    await user.type(input, '250')
    await user.tab()
    expect(input.value).toBe('100')
    expect(onValueChange.mock.lastCall?.[0]).toBe(100)
  })

  test('is written as the page’s language writes a number, unless its format says otherwise', () => {
    render(
      <>
        <NumberField aria-label="Seats" defaultValue={1234} />
        <NumberField aria-label="Year" defaultValue={2026} format={{ useGrouping: false }} />
      </>,
    )
    const expected = new Intl.NumberFormat().format(1234)
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Seats' }).value).toBe(expected)
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Year' }).value).toBe('2026')
  })

  test('says it is settled once it is left, not for each key typed, and at once for a step', async () => {
    const user = userEvent.setup()
    const onValueCommitted = vi.fn()
    render(<NumberField aria-label="Seats" onValueCommitted={onValueCommitted} />)
    const input = screen.getByRole('textbox', { name: 'Seats' })
    await user.type(input, '42')
    expect(onValueCommitted).not.toHaveBeenCalled()
    await user.tab()
    expect(onValueCommitted).toHaveBeenCalledOnce()
    expect(onValueCommitted.mock.lastCall?.[0]).toBe(42)
    await user.click(input)
    await user.keyboard('{ArrowUp}')
    expect(onValueCommitted).toHaveBeenCalledTimes(2)
    expect(onValueCommitted.mock.lastCall?.[0]).toBe(43)
  })

  test('says it is settled once a step pressed is let go', async () => {
    const user = userEvent.setup()
    const onValueCommitted = vi.fn()
    render(<NumberField aria-label="Seats" defaultValue={5} onValueCommitted={onValueCommitted} />)
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    expect(onValueCommitted).toHaveBeenCalledOnce()
    expect(onValueCommitted.mock.lastCall?.[0]).toBe(6)
  })

  test('is written as the language it is given writes a number', () => {
    render(<NumberField aria-label="Rate" defaultValue={1234.5} locale="de-DE" />)
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Rate' }).value).toBe('1.234,5')
  })

  test('keeps the places after the point its format allows', async () => {
    const user = userEvent.setup()
    render(<NumberField aria-label="Rate" format={{ maximumFractionDigits: 1 }} />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Rate' })
    await user.type(input, '2.25')
    await user.tab()
    expect(input.value).toBe('2.3')
  })

  test('takes nothing while disabled', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<NumberField aria-label="Seats" disabled onValueChange={onValueChange} />)
    const input = screen.getByRole('textbox', { name: 'Seats' })
    await user.type(input, '4{ArrowUp}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input.hasAttribute('disabled')).toBe(true)
  })

  test('is named and described by the field it is in, and wrong once the field finds it so', () => {
    render(
      <Field.Root invalid>
        <Field.Label>Seats</Field.Label>
        <NumberField />
        <Field.Description>How many can sign in at once</Field.Description>
      </Field.Root>,
    )
    const input = screen.getByRole('textbox', { name: 'Seats' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(descriptionOf(input)).toBe('How many can sign in at once')
  })

  test('is said to be a number field in the words it is given', () => {
    render(
      <UiProvider labels={CHINESE}>
        <NumberField aria-label="Seats" />
      </UiProvider>,
    )
    expect(screen.getByRole('textbox', { name: 'Seats' }).getAttribute('aria-roledescription')).toBe('数字输入框')
  })

  // Base UI sets the input a form reads beside the number field, so only what is seen is checked here.
  test('is placed by the class it is given, the input within it', () => {
    const { container } = render(<NumberField aria-label="Seats" className="w-40" />)
    const placed = container.firstElementChild
    expect(placed?.classList.contains('w-40')).toBe(true)
    expect(placed?.contains(screen.getByRole('textbox', { name: 'Seats' }))).toBe(true)
  })

  test('hands its ref the input itself', () => {
    const ref = { current: null as HTMLInputElement | null }
    render(<NumberField aria-label="Seats" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('textbox', { name: 'Seats' }))
  })
})

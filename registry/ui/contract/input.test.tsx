import { Field } from '@base-ui/react/field'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('an Input drawn by %s', (_, { Input }) => {
  test('reports what is typed into it, as it is typed', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Input aria-label="Name" onValueChange={onValueChange} />)
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Wren')
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['W', 'Wr', 'Wre', 'Wren'])
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Input aria-label="Name" value="Wren" onValueChange={onValueChange} />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Name' })
    await user.type(input, 's')
    expect(onValueChange.mock.lastCall?.[0]).toBe('Wrens')
    expect(input.value).toBe('Wren')
  })

  test('takes nothing while disabled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(<Input aria-label="Name" disabled onValueChange={onValueChange} />)
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Wren')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('is named by the field it is in, and wrong once the field finds it so', () => {
    render(
      <Field.Root invalid>
        <Field.Label>Name</Field.Label>
        <Input />
      </Field.Root>,
    )
    expect(screen.getByRole('textbox', { name: 'Name' }).getAttribute('aria-invalid')).toBe('true')
  })

  test('is placed by the class it is given, as one thing', () => {
    const { container } = render(<Input aria-label="Name" className="w-40" />)
    expect(container.firstElementChild?.classList.contains('w-40')).toBe(true)
    expect(container.childElementCount).toBe(1)
  })

  test('hands its ref the input itself', () => {
    const ref = { current: null as HTMLInputElement | null }
    render(<Input aria-label="Name" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('textbox', { name: 'Name' }))
  })
})

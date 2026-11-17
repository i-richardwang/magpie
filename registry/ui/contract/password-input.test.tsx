import { Field } from '@base-ui/react/field'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

afterEach(cleanup)

describe.each(EACH_STYLE)('a PasswordInput drawn by %s', (_, { PasswordInput, UiProvider }) => {
  test('hides what is typed, and reports it as it is typed', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<PasswordInput aria-label="Password" onValueChange={onValueChange} />)
    const input = screen.getByLabelText<HTMLInputElement>('Password')
    expect(input.type).toBe('password')
    await user.type(input, 'abc')
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['a', 'ab', 'abc'])
  })

  test('shows what is typed while its button is pressed, and says so', async () => {
    const user = userEvent.setup()
    render(<PasswordInput aria-label="Password" defaultValue="abc" />)
    const input = screen.getByLabelText<HTMLInputElement>('Password')
    const show = screen.getByRole('button', { name: 'Show password' })
    expect(show.getAttribute('aria-pressed')).toBe('false')
    await user.click(show)
    expect(show.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Password' })).toBe(input)
    expect(input.value).toBe('abc')
    await user.click(show)
    expect(show.getAttribute('aria-pressed')).toBe('false')
    expect(input.type).toBe('password')
  })

  test('is reached by the keyboard after the input, and pressed with the space bar', async () => {
    const user = userEvent.setup()
    render(<PasswordInput aria-label="Password" />)
    await user.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Password'))
    await user.tab()
    const show = screen.getByRole('button', { name: 'Show password' })
    expect(document.activeElement).toBe(show)
    await user.keyboard(' ')
    expect(show.getAttribute('aria-pressed')).toBe('true')
  })

  test('stays in a password manager’s reach: the kind of password it holds reaches the input', () => {
    render(<PasswordInput aria-label="Password" autoComplete="current-password" name="password" />)
    const input = screen.getByLabelText<HTMLInputElement>('Password')
    expect(input.getAttribute('autocomplete')).toBe('current-password')
    expect(input.name).toBe('password')
  })

  test('says its button in the words it is given', () => {
    render(
      <UiProvider labels={CHINESE}>
        <PasswordInput aria-label="Password" />
      </UiProvider>,
    )
    expect(screen.getByRole('button', { name: '显示密码' })).toBeTruthy()
  })

  test('takes nothing while disabled, its button with it', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(<PasswordInput aria-label="Password" disabled onValueChange={onValueChange} />)
    await user.type(screen.getByLabelText('Password'), 'abc')
    expect(onValueChange).not.toHaveBeenCalled()
    const show = screen.getByRole('button', { name: 'Show password' })
    await user.click(show)
    expect(show.getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByLabelText<HTMLInputElement>('Password').type).toBe('password')
  })

  test('is disabled with the field it is in, its button with it', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(
      <Field.Root disabled>
        <Field.Label>Password</Field.Label>
        <PasswordInput />
      </Field.Root>,
    )
    expect(screen.getByLabelText<HTMLInputElement>('Password').disabled).toBe(true)
    const show = screen.getByRole('button', { name: 'Show password' })
    expect(show.hasAttribute('disabled') || show.getAttribute('aria-disabled') === 'true').toBe(true)
    await user.click(show)
    expect(show.getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByLabelText<HTMLInputElement>('Password').type).toBe('password')
  })

  test('leaves the focus in the input when its button is pressed', async () => {
    const user = userEvent.setup()
    render(<PasswordInput aria-label="Password" />)
    const input = screen.getByLabelText('Password')
    await user.click(input)
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByRole('button', { name: 'Show password' }).getAttribute('aria-pressed')).toBe('true')
    expect(document.activeElement).toBe(input)
  })

  test('is named by the field it is in, and wrong once the field finds it so', () => {
    render(
      <Field.Root invalid>
        <Field.Label>Password</Field.Label>
        <PasswordInput />
      </Field.Root>,
    )
    expect(screen.getByLabelText('Password').getAttribute('aria-invalid')).toBe('true')
  })

  test('is placed by the class it is given, as one thing', () => {
    const { container } = render(<PasswordInput aria-label="Password" className="w-40" />)
    expect(container.firstElementChild?.classList.contains('w-40')).toBe(true)
    expect(container.childElementCount).toBe(1)
  })

  test('hands its ref the input itself', () => {
    const ref = { current: null as HTMLInputElement | null }
    render(<PasswordInput aria-label="Password" ref={ref} />)
    expect(ref.current).toBe(screen.getByLabelText('Password'))
  })
})

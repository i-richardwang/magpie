import { Form } from '@base-ui/react/form'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

/** What assistive technology reads after a control's name: the text of what describes it, in order. */
const descriptionOf = (element: HTMLElement) =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')

describe.each(EACH_STYLE)('a Field drawn by %s', (_, { Field, Input }) => {
  test('names its control by its label, and describes it by its hint', () => {
    render(
      <Field label="Email" hint="Where receipts are sent">
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(descriptionOf(input)).toBe('Where receipts are sent')
  })

  test('marks its control invalid while it has an error, and says the error with it', () => {
    render(
      <Field label="Email" error="This address is taken">
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(descriptionOf(input)).toContain('This address is taken')
    const message = screen.getByText('This address is taken')
    expect(message.closest('[hidden], [aria-hidden="true"]')).toBeNull()
  })

  test('leaves its control valid without one, and once it is gone', () => {
    const { rerender } = render(
      <Field label="Email" error="This address is taken">
        <Input />
      </Field>,
    )
    rerender(
      <Field label="Email">
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input.getAttribute('aria-invalid')).toBeNull()
    expect(screen.queryByText('This address is taken')).toBeNull()
  })

  test('focuses its control when its label is pressed', async () => {
    const user = userEvent.setup()
    render(
      <Field label="Email">
        <Input />
      </Field>,
    )
    await user.click(screen.getByText('Email'))
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Email' }))
  })

  test('disables its control', () => {
    render(
      <Field label="Email" disabled>
        <Input />
      </Field>,
    )
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' }).disabled).toBe(true)
  })

  test('is found by its name among the errors its form is given', () => {
    render(
      <Form errors={{ email: 'This address is taken' }}>
        <Field label="Email" name="email">
          <Input />
        </Field>
      </Form>,
    )
    expect(screen.getByRole('textbox', { name: 'Email' }).getAttribute('aria-invalid')).toBe('true')
  })

  test('is placed by the class it is given', () => {
    const { container } = render(
      <Field label="Email" className="w-80">
        <Input />
      </Field>,
    )
    expect(container.firstElementChild?.classList.contains('w-80')).toBe(true)
  })
})

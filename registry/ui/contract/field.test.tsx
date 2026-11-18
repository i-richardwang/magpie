import { Form } from '@base-ui/react/form'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

/** What assistive technology reads after a control's name: the text of what describes it, in order. */
const descriptionOf = (element: HTMLElement) =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')

describe.each(EACH_STYLE)('a Field drawn by %s', (_, { Field, Input, Switch, Select, Checkbox }) => {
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

  test('only focuses a switch when its label is pressed, and does not flip it', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <Field label="Alerts">
        <Switch onCheckedChange={onCheckedChange} />
      </Field>,
    )
    await user.click(screen.getByText('Alerts'))
    const control = screen.getByRole('switch', { name: 'Alerts' })
    expect(document.activeElement).toBe(control)
    expect(control.getAttribute('aria-checked')).toBe('false')
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test('only focuses a checkbox when its label is pressed, and does not tick it', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <Field label="Updates">
        <Checkbox onCheckedChange={onCheckedChange} />
      </Field>,
    )
    await user.click(screen.getByText('Updates'))
    const control = screen.getByRole('checkbox', { name: 'Updates' })
    expect(document.activeElement).toBe(control)
    expect(control.getAttribute('aria-checked')).toBe('false')
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test('only focuses a select when its label is pressed, and does not open it', async () => {
    const user = userEvent.setup()
    render(
      <Field label="Team">
        <Select options={[{ value: 'design', label: 'Design' }]} />
      </Field>,
    )
    await user.click(screen.getByText('Team'))
    const control = screen.getByRole('combobox', { name: 'Team' })
    expect(document.activeElement).toBe(control)
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(control.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  test('disables its control', () => {
    render(
      <Field label="Email" disabled>
        <Input />
      </Field>,
    )
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' }).disabled).toBe(true)
  })

  test('is found by its name among the errors its form is given, and says the error with it', () => {
    render(
      <Form errors={{ email: 'This address is taken' }}>
        <Field label="Email" name="email">
          <Input />
        </Field>
      </Form>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(descriptionOf(input)).toContain('This address is taken')
    expect(screen.getByText('This address is taken').closest('[hidden], [aria-hidden="true"]')).toBeNull()
  })

  test('checks its control as it is left, says what is wrong with it, and clears it once the value is put right', async () => {
    const user = userEvent.setup()
    render(
      <Field label="Code" validate={(value) => (String(value).length < 3 ? 'At least three letters' : null)}>
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Code' })
    await user.type(input, 'ab')
    expect(screen.queryByText('At least three letters')).toBeNull()
    await user.tab()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(descriptionOf(input)).toContain('At least three letters')
    expect(screen.getByText('At least three letters').closest('[hidden], [aria-hidden="true"]')).toBeNull()
    await user.type(input, 'c')
    expect(input.getAttribute('aria-invalid')).toBeNull()
    await waitFor(() => expect(screen.queryByText('At least three letters')).toBeNull())
  })

  test('says what the browser finds wrong with its control as it is left', async () => {
    const user = userEvent.setup()
    render(
      <Field label="Email">
        <Input type="email" />
      </Field>,
    )
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' })
    await user.type(input, 'not an address')
    await user.tab()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.validationMessage).not.toBe('')
    expect(descriptionOf(input)).toContain(input.validationMessage)
  })

  test('checks when its validationMode says, where it is given one', async () => {
    const user = userEvent.setup()
    render(
      <Field
        label="Code"
        validationMode="onChange"
        validate={(value) => (String(value).length < 3 ? 'At least three letters' : null)}
      >
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Code' })
    await user.type(input, 'ab')
    expect(descriptionOf(input)).toContain('At least three letters')
  })

  test('keeps its hint while there is an error, and reads the hint first', () => {
    render(
      <Field label="Email" hint="Where receipts are sent" error="This address is taken">
        <Input />
      </Field>,
    )
    const input = screen.getByRole('textbox', { name: 'Email' })
    expect(screen.getByText('Where receipts are sent').closest('[hidden], [aria-hidden="true"]')).toBeNull()
    expect(descriptionOf(input)).toBe('Where receipts are sent This address is taken')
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

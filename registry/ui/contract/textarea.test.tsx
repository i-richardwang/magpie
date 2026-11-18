import { Field } from '@base-ui/react/field'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Textarea drawn by %s', (_, { Textarea }) => {
  test('is a text box of several lines, reporting what is typed, as it is typed', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Textarea aria-label="Notes" onValueChange={onValueChange} />)
    const textarea = screen.getByRole('textbox', { name: 'Notes' })
    expect(textarea.tagName).toBe('TEXTAREA')
    await user.type(textarea, 'a{Enter}b')
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['a', 'a\n', 'a\nb'])
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Textarea aria-label="Notes" value="Wren" onValueChange={onValueChange} />)
    const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Notes' })
    await user.type(textarea, 's')
    expect(onValueChange.mock.lastCall?.[0]).toBe('Wrens')
    expect(textarea.value).toBe('Wren')
  })

  test('is as many lines tall as it is told', () => {
    render(<Textarea aria-label="Notes" rows={6} />)
    expect(screen.getByRole('textbox', { name: 'Notes' }).getAttribute('rows')).toBe('6')
  })

  test('takes nothing while disabled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(<Textarea aria-label="Notes" disabled onValueChange={onValueChange} />)
    await user.type(screen.getByRole('textbox', { name: 'Notes' }), 'Wren')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('is named and described by the field it is in, and wrong once the field finds it so', () => {
    render(
      <Field.Root invalid>
        <Field.Label>Notes</Field.Label>
        <Textarea />
        <Field.Description>Seen only by the team</Field.Description>
      </Field.Root>,
    )
    const textarea = screen.getByRole('textbox', { name: 'Notes' })
    expect(textarea.getAttribute('aria-invalid')).toBe('true')
    const described = textarea.getAttribute('aria-describedby') ?? ''
    expect(document.getElementById(described)?.textContent).toBe('Seen only by the team')
  })

  test('is disabled by the field it is in', () => {
    render(
      <Field.Root disabled>
        <Field.Label>Notes</Field.Label>
        <Textarea />
      </Field.Root>,
    )
    expect(screen.getByRole('textbox', { name: 'Notes' }).hasAttribute('disabled')).toBe(true)
  })

  test('is placed by the class it is given, as one thing', () => {
    const { container } = render(<Textarea aria-label="Notes" className="w-40" />)
    expect(container.firstElementChild?.classList.contains('w-40')).toBe(true)
    expect(container.childElementCount).toBe(1)
  })

  test('hands its ref the textarea itself', () => {
    const ref = { current: null as HTMLTextAreaElement | null }
    render(<Textarea aria-label="Notes" ref={ref} />)
    expect(ref.current).toBe(screen.getByRole('textbox', { name: 'Notes' }))
  })
})

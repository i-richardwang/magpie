import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { gone, highlighted } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { AutocompleteOption, AutocompleteProps } from './autocomplete'
import type { Style } from './components'

/** Made-up words a search answers with: those that start with what was typed. */
const WORDS = ['design', 'designer', 'research']
const suggested = (text: string): AutocompleteOption[] =>
  text ? WORDS.filter((word) => word.startsWith(text.toLowerCase())).map((word) => ({ value: word })) : []

/** An owner as an app's are: it holds the text and answers each change at once. */
function Owner(props: {
  Autocomplete: Style['Autocomplete']
  onValueChange?: (text: string) => void
  given?: Partial<AutocompleteProps>
}) {
  const [text, setText] = useState('')
  const { Autocomplete } = props
  return (
    <Autocomplete
      aria-label="Keyword"
      value={text}
      onValueChange={(next) => {
        setText(next)
        props.onValueChange?.(next)
      }}
      options={suggested(text)}
      placeholder="Type a keyword"
      {...props.given}
    />
  )
}

const field = (name = 'Keyword') => screen.getByRole<HTMLInputElement>('combobox', { name })
const listed = async () => {
  await screen.findByRole('listbox')
  return screen.queryAllByRole('option').map((each) => each.textContent)
}
describe.each(EACH_STYLE)('an Autocomplete drawn by %s', (_, { Autocomplete, Field }) => {
  test('is found by its name, as a combobox', () => {
    render(<Owner Autocomplete={Autocomplete} />)
    expect(field().getAttribute('aria-expanded')).toBe('false')
    expect(field().placeholder).toBe('Type a keyword')
  })

  test('is named by the label of the field it is in', () => {
    render(
      <Field label="Keyword">
        <Owner Autocomplete={Autocomplete} given={{ 'aria-label': undefined }} />
      </Field>,
    )
    expect(field().placeholder).toBe('Type a keyword')
  })

  test('reports the text as it is typed, and lists the suggestions its owner has for it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'des')
    expect(onValueChange.mock.calls.map(([text]) => text)).toEqual(['d', 'de', 'des'])
    await waitFor(async () => expect(await listed()).toEqual(['design', 'designer']))
  })

  test('keeps text no suggestion has', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'xy{Enter}')
    expect(field().value).toBe('xy')
    expect(onValueChange.mock.lastCall?.[0]).toBe('xy')
  })

  test('opens with its first suggestion lit, which Enter fills in', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'des')
    await highlighted('design')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.lastCall?.[0]).toBe('design')
    expect(field().value).toBe('design')
    await gone('listbox')
  })

  test('fills in the suggestion chosen by the arrow keys and Enter, reporting its text, and closes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'des')
    await highlighted('design')
    await user.keyboard('{ArrowDown}')
    await highlighted('designer')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.lastCall?.[0]).toBe('designer')
    expect(field().value).toBe('designer')
    await gone('listbox')
  })

  test('closes on Escape with the text as it was', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'des')
    await highlighted('design')
    await user.keyboard('{ArrowDown}')
    await highlighted('designer')
    onValueChange.mockClear()
    await user.keyboard('{Escape}')
    await gone('listbox')
    expect(field().value).toBe('des')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(field())
  })

  test('fills in the suggestion pressed', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'r')
    await user.click(await screen.findByRole('option', { name: 'research' }))
    expect(onValueChange.mock.lastCall?.[0]).toBe('research')
    expect(field().value).toBe('research')
  })

  test('shows a suggestion by its label, filling in its text', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <Owner
        Autocomplete={Autocomplete}
        onValueChange={onValueChange}
        given={{ options: [{ value: 'ux', label: 'User experience' }] }}
      />,
    )
    await user.type(field(), 'u')
    await user.click(await screen.findByRole('option', { name: 'User experience' }))
    expect(onValueChange.mock.lastCall?.[0]).toBe('ux')
  })

  test('keeps the text typed once Escape has shut the list', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'des')
    await highlighted('design')
    await user.keyboard('{Escape}')
    await gone('listbox')
    await user.keyboard('{Enter}')
    expect(field().value).toBe('des')
    expect(onValueChange.mock.lastCall?.[0]).toBe('des')
  })

  test('is emptied by Escape while its list is shut, as Base UI’s is', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'xyz{Escape}')
    expect(field().value).toBe('')
    expect(onValueChange.mock.lastCall?.[0]).toBe('')
  })

  test('leaves a composition’s Escape to the input method, its text kept', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Autocomplete={Autocomplete} onValueChange={onValueChange} />)
    await user.type(field(), 'xyz')
    onValueChange.mockClear()
    fireEvent.keyDown(field(), { key: 'Escape', isComposing: true })
    fireEvent.keyDown(field(), { key: 'Escape', keyCode: 229 })
    expect(field().value).toBe('xyz')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('lists suggestions that come while it is typed in, and not once it has been left', async () => {
    const user = userEvent.setup()
    const later = (options: AutocompleteOption[]) => <Owner Autocomplete={Autocomplete} given={{ options }} />
    const { rerender } = render(later([]))
    await user.type(field(), 'des')
    rerender(later([{ value: 'design' }]))
    await waitFor(async () => expect(await listed()).toEqual(['design']))
    await user.keyboard('{Escape}')
    await gone('listbox')

    await user.type(field(), 'k')
    rerender(later([]))
    await user.tab()
    rerender(later([{ value: 'desk' }]))
    await gone('listbox')
    expect(field().getAttribute('aria-expanded')).toBe('false')
  })

  test('lists a suggestion’s line under it, and its icon before it, drawn only', async () => {
    const user = userEvent.setup()
    render(
      <Owner
        Autocomplete={Autocomplete}
        given={{
          options: [{ value: 'ux', label: 'User experience', detail: 'A field', icon: <svg data-testid="icon" /> }],
        }}
      />,
    )
    await user.type(field(), 'u')
    const option = await screen.findByRole('option', { name: /User experience/ })
    expect(option.textContent).toBe('User experience' + 'A field')
    expect(screen.getByTestId('icon').closest('[aria-hidden="true"]')).not.toBeNull()
  })

  test('stays shut while it has nothing to show', async () => {
    const user = userEvent.setup()
    render(<Owner Autocomplete={Autocomplete} />)
    await user.type(field(), 'xyz')
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(field().getAttribute('aria-expanded')).toBe('false')
  })

  test('says, politely, what it says where there are no suggestions, where it is given', async () => {
    const user = userEvent.setup()
    render(<Owner Autocomplete={Autocomplete} given={{ empty: 'No such keyword' }} />)
    await user.type(field(), 'xyz')
    const line = await screen.findByText('No such keyword')
    expect(line.closest('[aria-live="polite"]')).not.toBeNull()
  })

  test('says, politely, that it is searching while the suggestions are on their way, its list busy', async () => {
    const user = userEvent.setup()
    render(<Owner Autocomplete={Autocomplete} given={{ searching: true }} />)
    await user.type(field(), 'des')
    await waitFor(() =>
      expect(
        screen.getAllByRole('status').some((each) => each.textContent?.includes('Searching')),
        'a status saying it is searching',
      ).toBe(true),
    )
    expect(screen.getByRole('listbox').getAttribute('aria-busy')).toBe('true')
  })

  test('holds its own text where the owner does not', async () => {
    const user = userEvent.setup()
    render(<Autocomplete aria-label="Keyword" defaultValue="de" options={[]} />)
    expect(field().value).toBe('de')
    await user.type(field(), 'sk')
    expect(field().value).toBe('desk')
  })

  test('takes nothing typed while disabled, and is passed over by Tab', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <>
        <Owner Autocomplete={Autocomplete} onValueChange={onValueChange} given={{ disabled: true }} />
        <button type="button">After</button>
      </>,
    )
    await user.type(field(), 'des')
    expect(onValueChange).not.toHaveBeenCalled()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test('sends the text with a form, under its name', () => {
    const { container } = render(
      <form>
        <Autocomplete aria-label="Keyword" name="keyword" defaultValue="design" options={[]} />
      </form>,
    )
    const form = container.querySelector('form')
    expect(form && new FormData(form).get('keyword')).toBe('design')
  })

  test('is placed by the class it is given', () => {
    const { container } = render(<Owner Autocomplete={Autocomplete} given={{ className: 'w-40' }} />)
    expect(container.querySelector('.w-40')?.contains(field())).toBe(true)
  })
})

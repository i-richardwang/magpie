import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../styles'
import { EACH_STYLE } from '../../../testing/styles'
import type { ComboboxOption, ComboboxProps } from './combobox'

afterEach(cleanup)

/** Made-up things a search answers with: every one for an empty search, else those whose name holds it. */
const TREES = ['Maple', 'Magnolia', 'Oak']
const found = (term: string) =>
  TREES.filter((tree) => tree.toLowerCase().includes(term.toLowerCase())).map((tree) => option(tree))
const option = (tree: string): ComboboxOption => ({ value: tree.toLowerCase(), label: tree })

/**
 * An owner as an app's are: it answers each search at once, holds the choice, and builds the
 * choice and what was found afresh on every render.
 */
function Owner(props: {
  Combobox: Style['Combobox']
  initial?: string | null
  onSearch?: (term: string) => void
  onValueChange?: (value: ComboboxOption | null) => void
  given?: Partial<ComboboxProps>
}) {
  const [chosen, setChosen] = useState<string | null>(props.initial ?? null)
  const [term, setTerm] = useState('')
  const { Combobox } = props
  return (
    <Combobox
      aria-label="Tree"
      value={chosen === null ? null : option(chosen)}
      options={found(term)}
      onSearch={(next) => {
        setTerm(next)
        props.onSearch?.(next)
      }}
      onValueChange={(next) => {
        setChosen(next?.label ?? null)
        props.onValueChange?.(next)
      }}
      empty="No tree by that name"
      placeholder="Choose a tree"
      searchPlaceholder="Search trees"
      {...props.given}
    />
  )
}

const trigger = (name = 'Tree') => screen.getByRole('combobox', { name, expanded: false })
/** The search the open popup puts the focus in. */
const search = () =>
  waitFor(() => {
    const focused = document.activeElement
    expect(
      focused instanceof HTMLInputElement && focused.closest('[role="dialog"]'),
      'the search in focus',
    ).toBeTruthy()
    return focused as HTMLInputElement
  })
const listed = () => screen.queryAllByRole('option').map((each) => each.textContent)
/** Waits for the keyboard to be on the option of this label. */
const highlighted = (label: string) =>
  waitFor(() => expect(screen.getByRole('option', { name: label }).hasAttribute('data-highlighted'), label).toBe(true))
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

describe.each(EACH_STYLE)('a Combobox drawn by %s', (_, { Combobox, Field }) => {
  test('is a trigger found by its name, reading as the chosen option, or the placeholder', () => {
    const { unmount } = render(<Owner Combobox={Combobox} initial="Oak" />)
    expect(trigger().textContent).toContain('Oak')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    unmount()
    render(<Owner Combobox={Combobox} />)
    expect(trigger().textContent).toContain('Choose a tree')
  })

  test('is named by the label of the field it is in', () => {
    render(
      <Field label="Tree">
        <Owner Combobox={Combobox} given={{ 'aria-label': undefined }} />
      </Field>,
    )
    expect(trigger().textContent).toContain('Choose a tree')
  })

  test('opens on a press with the focus in the search, which shows its placeholder, over what the owner has for no search', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Owner Combobox={Combobox} onSearch={onSearch} />)
    await user.click(trigger())
    expect((await search()).placeholder).toBe('Search trees')
    await waitFor(() => expect(listed()).toEqual(['Maple', 'Magnolia', 'Oak']))
    expect(onSearch).not.toHaveBeenCalled()
  })

  test('takes its placeholder for the search where it is given none of its own', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} given={{ searchPlaceholder: undefined }} />)
    await user.click(trigger())
    expect((await search()).placeholder).toBe('Choose a tree')
  })

  test('opens on the down arrow, the focus in the search', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} />)
    trigger().focus()
    await user.keyboard('{ArrowDown}')
    await search()
  })

  test('asks its owner to search for each key typed, and lists what it answers', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Owner Combobox={Combobox} onSearch={onSearch} />)
    await user.click(trigger())
    await search()
    await user.keyboard('ma')
    expect(onSearch.mock.calls.map(([term]) => term)).toEqual(['m', 'ma'])
    await waitFor(() => expect(listed()).toEqual(['Maple', 'Magnolia']))
  })

  test('opens with the first option highlighted, so Enter takes it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} onValueChange={onValueChange} />)
    await user.click(trigger())
    await search()
    await highlighted('Maple')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.calls).toEqual([[{ value: 'maple', label: 'Maple' }]])
  })

  test('opens with the chosen option highlighted', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} initial="Oak" />)
    await user.click(trigger())
    await search()
    await highlighted('Oak')
  })

  test('highlights the first option found, so Enter takes it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} onValueChange={onValueChange} />)
    await user.click(trigger())
    await search()
    await user.keyboard('mag')
    await highlighted('Magnolia')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.calls).toEqual([[{ value: 'magnolia', label: 'Magnolia' }]])
  })

  test('is chosen from by the arrow keys and Enter, reporting the option, and closes with the focus on the trigger', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} onValueChange={onValueChange} />)
    await user.click(trigger())
    await search()
    await user.keyboard('ma')
    await highlighted('Maple')
    await user.keyboard('{ArrowDown}')
    await highlighted('Magnolia')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.calls).toEqual([[{ value: 'magnolia', label: 'Magnolia' }]])
    await closed()
    expect(document.activeElement).toBe(trigger())
    expect(trigger().textContent).toContain('Magnolia')
  })

  test('reports the option pressed, and says which is chosen', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Maple" onValueChange={onValueChange} />)
    await user.click(trigger())
    await search()
    expect(screen.getByRole('option', { name: 'Maple' }).getAttribute('aria-selected')).toBe('true')
    await user.click(screen.getByRole('option', { name: 'Oak' }))
    expect(onValueChange.mock.lastCall?.[0]).toEqual({ value: 'oak', label: 'Oak' })
    await closed()
    expect(trigger().textContent).toContain('Oak')
  })

  test('closes on Escape with the choice unchanged and the focus on the trigger, and opens next on a fresh search', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const onSearch = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} onSearch={onSearch} />)
    await user.click(trigger())
    await search()
    await user.keyboard('ma')
    await screen.findByRole('option', { name: 'Maple' })
    await user.keyboard('{Escape}')
    await closed()
    expect(document.activeElement).toBe(trigger())
    expect(trigger().textContent).toContain('Oak')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(onSearch.mock.lastCall).toEqual([''])
    await user.keyboard('{ArrowDown}')
    expect((await search()).value).toBe('')
    await waitFor(() => expect(listed()).toEqual(['Maple', 'Magnolia', 'Oak']))
  })

  test('moves the choice to the option a letter typed on its shut trigger begins', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Maple" onValueChange={onValueChange} />)
    trigger().focus()
    await user.keyboard('o')
    expect(onValueChange.mock.calls).toEqual([[{ value: 'oak', label: 'Oak' }]])
    expect(trigger().textContent).toContain('Oak')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('says, politely, what it says where the search found nothing', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} />)
    await user.click(trigger())
    await search()
    await user.keyboard('xyz')
    const line = await screen.findByText('No tree by that name')
    expect(line.closest('[aria-live="polite"]')).not.toBeNull()
  })

  test('says, politely, that it is searching while the options are on their way', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} given={{ searching: true }} />)
    await user.click(trigger())
    await search()
    await waitFor(() =>
      expect(
        screen.getAllByRole('status').some((each) => each.textContent?.includes('Searching')),
        'a status saying it is searching',
      ).toBe(true),
    )
  })

  test('empties the choice with its clear button, where it is clearable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} given={{ clearable: true }} />)
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onValueChange.mock.calls).toEqual([[null]])
    expect(trigger().textContent).toContain('Choose a tree')
  })

  test('empties the choice on Backspace or Delete on the trigger, where it is clearable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} given={{ clearable: true }} />)
    trigger().focus()
    await user.keyboard('{Backspace}')
    expect(onValueChange.mock.calls).toEqual([[null]])
    expect(trigger().textContent).toContain('Choose a tree')
  })

  test('cannot be emptied unless it is clearable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} />)
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    trigger().focus()
    await user.keyboard('{Backspace}{Delete}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger().textContent).toContain('Oak')
  })

  test('cannot be opened while disabled, and is passed over by Tab', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(
      <>
        <button type="button">Before</button>
        <Owner Combobox={Combobox} given={{ disabled: true }} />
        <button type="button">After</button>
      </>,
    )
    await user.click(trigger())
    expect(screen.queryByRole('dialog')).toBeNull()
    screen.getByRole('button', { name: 'Before' }).focus()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test("sends the chosen option's value with a form, under its name", () => {
    const { container } = render(
      <form>
        <Owner Combobox={Combobox} initial="Oak" given={{ name: 'tree' }} />
      </form>,
    )
    const form = container.querySelector('form')
    expect(form && new FormData(form).get('tree')).toBe('oak')
  })

  test('is placed by the class it is given', () => {
    const { container } = render(<Owner Combobox={Combobox} given={{ className: 'w-40' }} />)
    expect(container.querySelector('.w-40')?.contains(trigger())).toBe(true)
  })
})

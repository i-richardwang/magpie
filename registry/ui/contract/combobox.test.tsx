import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../testing/styles'
import { EACH_STYLE } from '../../../testing/styles'
import type { ComboboxOption, ComboboxProps } from './combobox'

afterEach(cleanup)

/** Made-up things a search answers with: those whose name holds what was typed. */
const TREES = ['Maple', 'Magnolia', 'Oak']
const found = (term: string) =>
  term ? TREES.filter((tree) => tree.toLowerCase().includes(term.toLowerCase())).map((tree) => option(tree)) : []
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
      placeholder="Search trees"
      {...props.given}
    />
  )
}

const field = (name = 'Tree') => screen.getByRole<HTMLInputElement>('combobox', { name })
const listed = async () => {
  await screen.findByRole('listbox')
  return screen.queryAllByRole('option').map((each) => each.textContent)
}
/** Waits for the keyboard to be on the option of this label. */
const highlighted = (label: string) =>
  waitFor(() => expect(screen.getByRole('option', { name: label }).hasAttribute('data-highlighted'), label).toBe(true))
const closed = () => waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())

describe.each(EACH_STYLE)('a Combobox drawn by %s', (_, { Combobox, Field }) => {
  test('is found by its name, and shows the chosen option by its label', () => {
    render(<Owner Combobox={Combobox} initial="Oak" />)
    expect(field().value).toBe('Oak')
    expect(field().getAttribute('aria-expanded')).toBe('false')
  })

  test('is named by the label of the field it is in', () => {
    render(
      <Field label="Tree">
        <Owner Combobox={Combobox} given={{ 'aria-label': undefined }} />
      </Field>,
    )
    expect(field().placeholder).toBe('Search trees')
  })

  test('asks its owner to search for each key typed, and lists what it answers', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Owner Combobox={Combobox} onSearch={onSearch} />)
    await user.type(field(), 'ma')
    expect(onSearch.mock.calls.map(([term]) => term)).toEqual(['m', 'ma'])
    await waitFor(async () => expect(await listed()).toEqual(['Maple', 'Magnolia']))
  })

  test('keeps the chosen option listed whatever was found, and each key typed into a field holding it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} />)
    await user.clear(field())
    await user.keyboard('ma')
    expect(field().value).toBe('ma')
    await waitFor(async () => expect(await listed()).toEqual(['Oak', 'Maple', 'Magnolia']))
    expect(screen.getByRole('option', { name: 'Oak' }).getAttribute('aria-selected')).toBe('true')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('is chosen from by the arrow keys and Enter, reporting the option, and closes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} onValueChange={onValueChange} />)
    await user.type(field(), 'ma')
    await screen.findByRole('option', { name: 'Magnolia' })
    await user.keyboard('{ArrowDown}')
    await highlighted('Maple')
    await user.keyboard('{ArrowDown}')
    await highlighted('Magnolia')
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.calls).toEqual([[{ value: 'magnolia', label: 'Magnolia' }]])
    await closed()
    expect(field().value).toBe('Magnolia')
  })

  test('reports the option pressed', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} onValueChange={onValueChange} />)
    await user.type(field(), 'oa')
    await user.click(await screen.findByRole('option', { name: 'Oak' }))
    expect(onValueChange.mock.lastCall?.[0]).toEqual({ value: 'oak', label: 'Oak' })
    expect(field().value).toBe('Oak')
  })

  test('shows its choice again when closed by Escape, the choice unchanged', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} />)
    await user.clear(field())
    await user.keyboard('ma')
    await screen.findByRole('option', { name: 'Maple' })
    await user.keyboard('{Escape}')
    await closed()
    await user.tab()
    await waitFor(() => expect(field().value).toBe('Oak'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('says, politely, what it says where the search found nothing', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} />)
    await user.type(field(), 'xyz')
    const line = await screen.findByText('No tree by that name')
    expect(line.closest('[aria-live="polite"]')).not.toBeNull()
  })

  test('says, politely, that it is searching while the options are on their way', async () => {
    const user = userEvent.setup()
    render(<Owner Combobox={Combobox} given={{ searching: true }} />)
    await user.type(field(), 'ma')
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
    expect(field().value).toBe('')
  })

  test('empties the choice on Escape while its list is shut, where it is clearable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} given={{ clearable: true }} />)
    await user.click(field())
    await user.keyboard('{Escape}')
    expect(onValueChange.mock.calls).toEqual([[null]])
    expect(field().value).toBe('')
  })

  test('cannot be emptied unless it is clearable', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Owner Combobox={Combobox} initial="Oak" onValueChange={onValueChange} />)
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    await user.click(field())
    await user.keyboard('{Escape}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field().value).toBe('Oak')
  })

  test('takes nothing typed while disabled, and is passed over by Tab', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onSearch = vi.fn()
    render(
      <>
        <Owner Combobox={Combobox} onSearch={onSearch} given={{ disabled: true }} />
        <button type="button">After</button>
      </>,
    )
    await user.type(field(), 'ma')
    expect(onSearch).not.toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).toBeNull()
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
    expect(container.querySelector('.w-40')?.contains(field())).toBe(true)
  })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'

/** A list's search as a page holds it, drawn by `Search`, reporting each change to `onChange`. */
function People(props: {
  Search: Style['SearchInput']
  initial?: string
  searching?: boolean
  onChange?: (value: string) => void
}) {
  const { Search, initial = '', searching = false, onChange } = props
  const [term, setTerm] = useState(initial)
  return (
    <Search
      aria-label="Search people"
      placeholder="Name or team"
      searching={searching}
      value={term}
      onValueChange={(value) => {
        setTerm(value)
        onChange?.(value)
      }}
    />
  )
}

describe.each(EACH_STYLE)('a SearchInput drawn by %s', (_, { SearchInput }) => {
  test('is a searchbox named by its label, showing what to type while it is empty', () => {
    render(<People Search={SearchInput} />)
    const field = screen.getByRole('searchbox', { name: 'Search people' })
    expect(field.getAttribute('placeholder')).toBe('Name or team')
  })

  test('reports each change to what is typed', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<People Search={SearchInput} onChange={onChange} />)
    await user.type(screen.getByRole('searchbox'), 'ana')
    expect(onChange.mock.calls.map(([value]) => value)).toEqual(['a', 'an', 'ana'])
  })

  test('is emptied by Escape once something is typed', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<People Search={SearchInput} initial="ana" onChange={onChange} />)
    await user.click(screen.getByRole('searchbox'))
    await user.keyboard('{Escape}')
    expect(onChange).toHaveBeenLastCalledWith('')
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('')
  })

  test('reports a word composed through an input method once it is committed', () => {
    const onChange = vi.fn()
    render(<People Search={SearchInput} onChange={onChange} />)
    const field = screen.getByRole<HTMLInputElement>('searchbox')
    fireEvent.compositionStart(field)
    fireEvent.change(field, { target: { value: 'zhang' } })
    expect(field.value).toBe('zhang')
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.change(field, { target: { value: '张' } })
    fireEvent.compositionEnd(field)
    expect(onChange.mock.calls).toEqual([['张']])
  })

  test('leaves a composition’s Escape to the input method', () => {
    const onChange = vi.fn()
    render(<People Search={SearchInput} initial="ana" onChange={onChange} />)
    const field = screen.getByRole('searchbox')
    fireEvent.keyDown(field, { key: 'Escape', isComposing: true })
    fireEvent.keyDown(field, { key: 'Escape', keyCode: 229 })
    expect(onChange).not.toHaveBeenCalled()
    expect((field as HTMLInputElement).value).toBe('ana')
  })

  test('is emptied by its clear button, which is there only once something is typed', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { unmount } = render(<People Search={SearchInput} onChange={onChange} />)
    expect(screen.queryByRole('button', { name: 'Clear', hidden: true })).toBeNull()
    unmount()
    render(<People Search={SearchInput} initial="ana" onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Clear', hidden: true }))
    expect(onChange).toHaveBeenLastCalledWith('')
  })

  test('keeps the focus in the field through a press on its clear button, which Tab passes by', async () => {
    const user = userEvent.setup()
    render(<People Search={SearchInput} initial="ana" />)
    const field = screen.getByRole('searchbox')
    await user.click(field)
    await user.tab()
    expect(document.activeElement).not.toBe(screen.getByRole('button', { name: 'Clear', hidden: true }))
    await user.click(field)
    await user.click(screen.getByRole('button', { name: 'Clear', hidden: true }))
    expect(document.activeElement).toBe(field)
  })

  test('is emptied by Escape while it searches, and by its clear button once the search is done', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(<People Search={SearchInput} initial="ana" searching onChange={onChange} />)
    await user.click(screen.getByRole('searchbox'))
    await user.keyboard('{Escape}')
    expect(onChange).toHaveBeenLastCalledWith('')
    await user.keyboard('bo')
    rerender(<People Search={SearchInput} initial="ana" onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Clear', hidden: true }))
    expect(onChange).toHaveBeenLastCalledWith('')
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('')
  })
})

/** A popup a search is put in, drawn open by a style round `search` and closed through `onOpenChange`. */
type Place = (ui: Style, search: React.ReactNode, onOpenChange: (open: boolean) => void) => React.ReactElement

const PLACES: [string, Place][] = [
  [
    'Dialog',
    ({ Dialog }, search, onOpenChange) => (
      <Dialog open title="Find people" onOpenChange={onOpenChange}>
        {search}
      </Dialog>
    ),
  ],
  [
    'Sheet',
    ({ Sheet }, search, onOpenChange) => (
      <Sheet open title="Find people" onOpenChange={onOpenChange}>
        {search}
      </Sheet>
    ),
  ],
  [
    'Drawer',
    ({ Drawer }, search, onOpenChange) => (
      <Drawer open title="Find people" onOpenChange={onOpenChange}>
        {search}
      </Drawer>
    ),
  ],
  [
    'Popover',
    ({ Popover }, search, onOpenChange) => (
      <Popover
        open
        aria-label="Find people"
        trigger={<button type="button">People</button>}
        onOpenChange={onOpenChange}
      >
        {search}
      </Popover>
    ),
  ],
  [
    'Menu',
    ({ Menu }, search, onOpenChange) => (
      <Menu open trigger={<button type="button">People</button>} onOpenChange={onOpenChange}>
        {search}
      </Menu>
    ),
  ],
]

describe.each(EACH_STYLE)('a field typed into, drawn by %s, in a popup', (_, ui) => {
  test.each(PLACES)(
    'a SearchInput in a %s takes the Escape that empties it, and leaves the next to close the popup',
    async (_, place) => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(place(ui, <People Search={ui.SearchInput} initial="ana" />, onOpenChange))
      await user.click(screen.getByRole('searchbox'))
      await user.keyboard('{Escape}')
      expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('')
      expect(onOpenChange).not.toHaveBeenCalled()
      await user.keyboard('{Escape}')
      expect(onOpenChange.mock.lastCall?.[0]).toBe(false)
    },
  )

  test.each(PLACES)(
    'an Autocomplete in a %s takes the Escape that empties it, and leaves the next to close the popup',
    async (_, place) => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      render(place(ui, <ui.Autocomplete aria-label="Person" options={[]} defaultValue="ana" />, onOpenChange))
      await user.click(screen.getByRole('combobox', { name: 'Person' }))
      await user.keyboard('{Escape}')
      expect((screen.getByRole('combobox', { name: 'Person' }) as HTMLInputElement).value).toBe('')
      expect(onOpenChange).not.toHaveBeenCalled()
      await user.keyboard('{Escape}')
      expect(onOpenChange.mock.lastCall?.[0]).toBe(false)
    },
  )

  test.each(PLACES)(
    'an Autocomplete in a %s takes the Escape that shuts its list, and keeps its text',
    async (_, place) => {
      const user = userEvent.setup()
      const onOpenChange = vi.fn()
      const options = [{ value: 'Ana Lima' }, { value: 'Ana Sousa' }]
      render(place(ui, <ui.Autocomplete aria-label="Person" options={options} defaultValue="ana" />, onOpenChange))
      await user.click(screen.getByRole('combobox', { name: 'Person' }))
      expect(await screen.findByRole('listbox')).toBeTruthy()
      await user.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
      expect((screen.getByRole('combobox', { name: 'Person' }) as HTMLInputElement).value).toBe('ana')
      expect(onOpenChange).not.toHaveBeenCalled()
    },
  )
})

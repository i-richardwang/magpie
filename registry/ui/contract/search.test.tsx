import { render, screen } from '@testing-library/react'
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

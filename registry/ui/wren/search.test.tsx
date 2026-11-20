import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { SearchInput } from './search'

function Field(props: { onSearch?: (value: string) => void; keys?: readonly string[] }) {
  const [value, setValue] = useState('')
  return <SearchInput aria-label="Search reports" value={value} onValueChange={setValue} {...props} />
}

describe('a wren SearchInput', () => {
  test('is held in a search landmark', () => {
    render(<Field />)
    const field = screen.getByRole('searchbox', { name: 'Search reports' })
    expect(field.closest('search')).toBeTruthy()
  })

  test('searches what is typed on Enter', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Field onSearch={onSearch} />)
    await user.type(screen.getByRole('searchbox'), 'weekly{Enter}')
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('weekly')
  })

  test('searches for nothing as Escape empties it', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Field onSearch={onSearch} />)
    await user.type(screen.getByRole('searchbox'), 'weekly{Escape}')
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('')
  })

  test('keeps its clear button out of the way of Tab', async () => {
    const user = userEvent.setup()
    render(<Field />)
    await user.type(screen.getByRole('searchbox'), 'weekly')
    expect(screen.getByRole('button', { name: 'Clear' }).tabIndex).toBe(-1)
  })

  test('takes the focus on its keys pressed anywhere, and shows them only while it is empty and has no focus', async () => {
    const user = userEvent.setup()
    const { container } = render(<Field keys={['mod', 'K']} />)
    expect(container.querySelector('kbd')).toBeTruthy()
    await user.keyboard('{Control>}k{/Control}')
    expect(document.activeElement).toBe(screen.getByRole('searchbox'))
    expect(container.querySelector('kbd')).toBeNull()
  })
})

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

  test('shows its keys, and takes the focus on them pressed anywhere', async () => {
    const user = userEvent.setup()
    const { container } = render(<Field keys={['/']} />)
    expect(container.querySelector('kbd')).toBeTruthy()
    await user.keyboard('/')
    const field = screen.getByRole('searchbox')
    expect(document.activeElement).toBe(field)
    expect(field).toHaveProperty('value', '')
  })
})

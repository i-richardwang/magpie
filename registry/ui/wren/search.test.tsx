import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { SearchInput } from './search'

afterEach(cleanup)

function Field(props: { onSearch?: (value: string) => void; keys?: readonly string[] }) {
  const [value, setValue] = useState('')
  return <SearchInput aria-label="Search reports" value={value} onValueChange={setValue} {...props} />
}

describe('a wren SearchInput', () => {
  test('is a search field in a search landmark, named as told', () => {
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

  test('empties on Escape, and searches for nothing', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    render(<Field onSearch={onSearch} />)
    const field = screen.getByRole<HTMLInputElement>('searchbox')
    await user.type(field, 'weekly{Escape}')
    expect(field.value).toBe('')
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('')
  })

  test('empties by its button once something is typed, the button no stop for Tab', async () => {
    const user = userEvent.setup()
    render(<Field />)
    const field = screen.getByRole<HTMLInputElement>('searchbox')
    expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull()
    await user.type(field, 'weekly')
    const clear = screen.getByRole('button', { name: 'Clear' })
    expect(clear.tabIndex).toBe(-1)
    await user.click(clear)
    expect(field.value).toBe('')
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

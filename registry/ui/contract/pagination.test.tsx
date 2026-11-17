import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../testing/styles'
import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const step = (name: 'Previous page' | 'Next page') => screen.getByRole('button', { name })

/** A step says it is unavailable as a button does: disabled, or, where it keeps its focus, `aria-disabled`. */
const unavailable = (element: HTMLElement) =>
  element.hasAttribute('disabled') || element.getAttribute('aria-disabled') === 'true'

/** What the landmark marks as the page in view: the one element saying so, and the page it shows. */
function current(nav: HTMLElement) {
  const marked = [...nav.querySelectorAll<HTMLElement>('[aria-current]')]
  expect(marked).toHaveLength(1)
  const [element] = marked
  expect(element?.getAttribute('aria-current')).toBe('page')
  return element instanceof HTMLInputElement ? element.value : element?.textContent
}

/** A style's Pagination as an app holds one: the page it reports becomes the page in view. */
function Held({ Pagination, first }: { Pagination: Style['Pagination']; first: number }) {
  const [page, setPage] = useState(first)
  return <Pagination page={page} onPageChange={setPage} total={90} pageSize={10} />
}

describe.each(EACH_STYLE)('a Pagination drawn by %s', (_, { Pagination }) => {
  test('is a navigation landmark, named for what it is unless given a name', () => {
    render(<Pagination page={1} onPageChange={() => {}} total={90} pageSize={10} />)
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeTruthy()
    cleanup()
    render(<Pagination aria-label="Pages of results" page={1} onPageChange={() => {}} total={90} pageSize={10} />)
    expect(screen.getByRole('navigation', { name: 'Pages of results' })).toBeTruthy()
  })

  test('marks the page in view as the current one', () => {
    const { rerender } = render(<Pagination page={3} onPageChange={() => {}} total={90} pageSize={10} />)
    const nav = screen.getByRole('navigation', { name: 'Pagination' })
    expect(current(nav)).toBe('3')
    rerender(<Pagination page={9} onPageChange={() => {}} total={90} pageSize={10} />)
    expect(current(nav)).toBe('9')
  })

  test('reports the page before and the page after, each once, from its steps', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={4} onPageChange={onPageChange} total={90} pageSize={10} />)
    await user.click(step('Previous page'))
    await user.click(step('Next page'))
    expect(onPageChange.mock.calls).toEqual([[3], [5]])
  })

  test('counts its pages from the rows and how many a page shows, the last one partly full', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()
    render(<Pagination page={9} onPageChange={onPageChange} total={95} pageSize={10} />)
    expect(unavailable(step('Next page'))).toBe(false)
    await user.click(step('Next page'))
    expect(onPageChange).toHaveBeenCalledWith(10)
  })

  test('has no step before the first page, nor after the last', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onPageChange = vi.fn()
    const { rerender } = render(<Pagination page={1} onPageChange={onPageChange} total={90} pageSize={10} />)
    expect(unavailable(step('Previous page'))).toBe(true)
    expect(unavailable(step('Next page'))).toBe(false)
    await user.click(step('Previous page'))

    rerender(<Pagination page={9} onPageChange={onPageChange} total={90} pageSize={10} />)
    expect(unavailable(step('Next page'))).toBe(true)
    expect(unavailable(step('Previous page'))).toBe(false)
    await user.click(step('Next page'))
    expect(onPageChange).not.toHaveBeenCalled()
  })

  test('keeps the focus on a step that pages to an end, so the keys can page back from it', async () => {
    const user = userEvent.setup()
    render(<Held Pagination={Pagination} first={8} />)
    step('Next page').focus()
    await user.keyboard('{Enter}')
    expect(current(screen.getByRole('navigation'))).toBe('9')
    expect(unavailable(step('Next page'))).toBe(true)
    expect(document.activeElement).toBe(step('Next page'))
    await user.keyboard('{Enter}')
    expect(current(screen.getByRole('navigation'))).toBe('9')
  })

  test('offers no choice of how many rows a page shows unless the app takes it', () => {
    render(<Pagination page={1} onPageChange={() => {}} total={90} pageSize={10} />)
    expect(screen.queryByRole('combobox', { name: 'Rows per page' })).toBeNull()
  })

  test('offers the default sizes, the chosen one selected, and reports the size chosen', async () => {
    const user = userEvent.setup()
    const onPageSizeChange = vi.fn()
    render(<Pagination page={1} onPageChange={() => {}} total={90} pageSize={10} onPageSizeChange={onPageSizeChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Rows per page' }))
    const options = within(await screen.findByRole('listbox')).getAllByRole('option')
    expect(options.map((option) => option.textContent?.match(/\d+/)?.[0])).toEqual(['10', '25', '50', '100'])
    expect(options[0]?.getAttribute('aria-selected')).toBe('true')
    await user.click(options[2] as HTMLElement)
    expect(onPageSizeChange).toHaveBeenCalledExactlyOnceWith(50)
  })

  test('offers the sizes the app gives', async () => {
    const user = userEvent.setup()
    render(
      <Pagination
        page={1}
        onPageChange={() => {}}
        total={900}
        pageSize={20}
        pageSizes={[20, 50, 100, 200]}
        onPageSizeChange={() => {}}
      />,
    )
    await user.click(screen.getByRole('combobox', { name: 'Rows per page' }))
    const options = within(await screen.findByRole('listbox')).getAllByRole('option')
    expect(options.map((option) => option.textContent?.match(/\d+/)?.[0])).toEqual(['20', '50', '100', '200'])
  })
})

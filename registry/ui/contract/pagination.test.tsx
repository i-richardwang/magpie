import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, expectTypeOf, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'
import { CHINESE } from './labels-zh'
import type { PageSize, PaginationProps } from './pagination'

test('types the page-size callback by the options the reader can choose', () => {
  type Custom = 15 | 30
  type Input = { page: number; total: number; onPageChange: (page: number) => void; pageSize: Custom }
  type WithChoice = Input & { onPageSizeChange: (size: Custom) => void }
  expectTypeOf<Input>().toExtend<PaginationProps<Custom>>()
  expectTypeOf<WithChoice>().not.toExtend<PaginationProps<Custom>>()
  expectTypeOf<WithChoice & { pageSizes: Custom[] }>().toExtend<PaginationProps<Custom>>()
  expectTypeOf<
    Omit<Input, 'pageSize'> & { pageSize: PageSize; onPageSizeChange: (size: PageSize) => void }
  >().toExtend<PaginationProps>()
})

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

/** The count of rows in view: shown, and said politely, whole, as it changes. */
function count(words: string) {
  const shown = screen.getByText(words)
  const live = shown.closest('[aria-live]')
  expect(live?.getAttribute('aria-live')).toBe('polite')
  expect(live?.getAttribute('aria-atomic')).toBe('true')
  return shown
}

describe.each(EACH_STYLE)('a Pagination drawn by %s', (_, { Pagination, UiProvider }) => {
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
    const user = userEvent.setup()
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

  test('says which rows are in view out of how many, politely, as the page changes', () => {
    const { rerender } = render(<Pagination page={3} onPageChange={() => {}} total={95} pageSize={10} />)
    expect(count('21-30 of 95')).toBeTruthy()
    rerender(<Pagination page={10} onPageChange={() => {}} total={95} pageSize={10} />)
    expect(count('91-95 of 95')).toBeTruthy()
  })

  test('shows a page asked for past the last as the last, with nothing after it', () => {
    render(<Pagination page={12} onPageChange={() => {}} total={95} pageSize={10} />)
    expect(count('91-95 of 95')).toBeTruthy()
    expect(current(screen.getByRole('navigation', { name: 'Pagination' }))).toBe('10')
    const next = screen.getByRole('button', { name: 'Next page' })
    expect(next.getAttribute('aria-disabled') === 'true' || next.hasAttribute('disabled')).toBe(true)
  })

  test('says which rows are in view in the words the app set', () => {
    render(
      <UiProvider labels={CHINESE}>
        <Pagination page={3} onPageChange={() => {}} total={95} pageSize={10} />
      </UiProvider>,
    )
    expect(count('第 21-30 条，共 95 条')).toBeTruthy()
  })

  test('sets the thousands of its count apart, as each language writes them', () => {
    render(<Pagination page={2} onPageChange={() => {}} total={12345} pageSize={10} />)
    expect(count('11-20 of 12,345')).toBeTruthy()
    cleanup()
    render(
      <UiProvider labels={CHINESE}>
        <Pagination page={2} onPageChange={() => {}} total={12345} pageSize={10} />
      </UiProvider>,
    )
    expect(count('第 11-20 条，共 12,345 条')).toBeTruthy()
  })

  test('on a single page has nothing to step, and shows only the count', () => {
    render(<Pagination page={1} onPageChange={() => {}} total={7} pageSize={10} />)
    expect(count('1-7 of 7')).toBeTruthy()
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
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

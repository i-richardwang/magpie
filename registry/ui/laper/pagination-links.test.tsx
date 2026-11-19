import type { LinkProps } from '@tanstack/react-router'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  RouterProvider,
  useSearch,
} from '@tanstack/react-router'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { PaginationLinks } from './pagination-links'

/**
 * The list's address at `page`: what the address holds, with the page, the first left out,
 * cast to the router's own type, which only an app's routes spell out.
 */
const at = (page: number) =>
  ((held: Record<string, unknown>) => ({ ...held, page: page === 1 ? undefined : page })) as NonNullable<
    LinkProps['search']
  >

// The router restores the scroll on each page it opens, which jsdom, drawing no layout, has none of.
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** A list of `total` rows, 10 to a page, on a page of its own whose URL holds its page and a term, its steps the router's links. */
async function renderList(url: string, total = 95) {
  const root = createRootRoute()
  const list = createRoute({
    getParentRoute: () => root,
    path: '/',
    validateSearch: (search: Record<string, unknown>) => ({
      page: search.page as number | undefined,
      q: search.q as string | undefined,
    }),
    component: function List() {
      const { page = 1 }: { page?: number } = useSearch({ strict: false })
      return (
        <PaginationLinks page={page} pageSize={10} total={total} render={(to) => <Link to="." search={at(to)} />} />
      )
    },
  })
  const router = createRouter({
    routeTree: root.addChildren([list]),
    history: createMemoryHistory({ initialEntries: [url] }),
  })
  render(<RouterProvider router={router} />)
  await waitFor(() => expect(router.state.status).toBe('idle'))
  return router
}

const step = (name: string) => screen.getByRole('link', { name })

describe('a list of several pages', () => {
  test('says which rows are shown, and links to its other pages, keeping what else the URL holds', async () => {
    await renderList('/?q=egret&page=3')
    expect(screen.getByText('21-30 of 95')).toBeTruthy()
    expect(step('First page').getAttribute('href')).toBe('/?q=egret')
    expect(step('Previous page').getAttribute('href')).toBe('/?q=egret&page=2')
    expect(step('Next page').getAttribute('href')).toBe('/?q=egret&page=4')
    expect(step('Last page').getAttribute('href')).toBe('/?q=egret&page=10')
  })

  test('leads nowhere past its ends', async () => {
    await renderList('/')
    for (const name of ['First page', 'Previous page']) expect(step(name).getAttribute('aria-disabled')).toBe('true')
    expect(step('Next page').getAttribute('aria-disabled')).toBeNull()

    cleanup()
    await renderList('/?page=10')
    expect(screen.getByText('91-95 of 95')).toBeTruthy()
    for (const name of ['Next page', 'Last page']) expect(step(name).getAttribute('aria-disabled')).toBe('true')
  })

  test('opens the page typed, the last for a number past it, and stays for nothing or 0', async () => {
    const user = userEvent.setup()
    const router = await renderList('/?page=3')
    const box = screen.getByRole('textbox', { name: 'Page' })

    await user.clear(box)
    await user.type(box, '7x{Enter}')
    await waitFor(() => expect(router.state.location.search).toEqual({ page: 7 }))

    await user.clear(box)
    await user.type(box, '99{Enter}')
    await waitFor(() => expect(router.state.location.search).toEqual({ page: 10 }))

    await user.clear(box)
    await user.type(box, '0')
    await user.tab()
    expect(router.state.location.search).toEqual({ page: 10 })
    expect((box as HTMLInputElement).value).toBe('10')
  })
})

describe('a list of one page', () => {
  test('shows the count alone', async () => {
    await renderList('/', 10)
    expect(screen.getByText('1-10 of 10')).toBeTruthy()
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})

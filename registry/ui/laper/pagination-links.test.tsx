import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useSearch,
} from '@tanstack/react-router'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { PaginationLinks } from './pagination-links'

// The router restores the scroll on each page it opens, which jsdom, drawing no layout, has none of.
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** A list of `total` rows, 10 to a page, on a page of its own whose URL holds its page and a term. */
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
      return <PaginationLinks page={page} pageSize={10} total={total} />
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
  test('has no foot', async () => {
    await renderList('/', 10)
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})

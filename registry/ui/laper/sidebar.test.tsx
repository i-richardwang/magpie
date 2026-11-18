import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { AccountCard, NavButton, NavLink, Sidebar } from './sidebar'

// The router restores the scroll on each page it opens, which jsdom, drawing no layout, has none of.
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  delete document.documentElement.dataset.sidebar
  localStorage.clear()
})

const Glyph = () => <svg aria-hidden="true" />

function Shell() {
  return (
    <Sidebar
      logo={<span>Logo</span>}
      actions={
        <>
          <NavLink to="/settings" icon={<Glyph />}>
            Settings
          </NavLink>
          <NavButton icon={<Glyph />}>Invite</NavButton>
        </>
      }
      foot={<AccountCard aria-label="Account" name="Jordan Lee" avatar="J" detail="Editor · 120" />}
    >
      <NavLink to="/" exact icon={<Glyph />}>
        Overview
      </NavLink>
      <NavLink to="/reports" icon={<Glyph />}>
        Reports
      </NavLink>
    </Sidebar>
  )
}

/** The sidebar on a page of its own, at `at`, every address it links to answered. */
function renderSidebar(at: string) {
  const root = createRootRoute({ component: Shell })
  const any = createRoute({ getParentRoute: () => root, path: '$' })
  const home = createRoute({ getParentRoute: () => root, path: '/' })
  const router = createRouter({
    routeTree: root.addChildren([home, any]),
    history: createMemoryHistory({ initialEntries: [at] }),
  })
  render(<RouterProvider router={router} />)
  return router
}

describe('the sidebar', () => {
  test('marks the page one is on, among its pages and the rows at its foot alike', async () => {
    renderSidebar('/settings')
    const settings = await screen.findByRole('link', { name: 'Settings' })
    expect(settings.getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBeNull()
    expect(screen.getByRole('button', { name: 'Invite' })).toBeTruthy()
  })

  test('shows the account, its quiet line under the name', async () => {
    renderSidebar('/')
    const account = await screen.findByRole('button', { name: 'Account' })
    expect(account.textContent).toContain('Jordan Lee')
    expect(account.textContent).toContain('Editor · 120')
  })

  test('folds to its icons and opens again, remembering which (D14)', async () => {
    const user = userEvent.setup()
    renderSidebar('/')
    await user.click(await screen.findByRole('button', { name: 'Collapse sidebar' }))
    expect(document.documentElement.dataset.sidebar).toBe('collapsed')
    expect(localStorage.getItem('ui.sidebar')).toBe('collapsed')
    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }))
    expect(document.documentElement.dataset.sidebar).toBeUndefined()
    expect(localStorage.getItem('ui.sidebar')).toBeNull()
  })
})

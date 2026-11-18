import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test } from 'vitest'

import { MenuItem } from './menu'
import { AppShell, NavLink, Sidebar, SidebarAccount } from './shell'

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset.sidebar
  localStorage.clear()
})

const Glyph = () => <svg aria-hidden="true" />

function Shell() {
  return (
    <AppShell
      sidebar={
        <Sidebar
          logo="Logo"
          account={
            <SidebarAccount name="Jordan Lee" detail="Editor · 120">
              <MenuItem>Sign out</MenuItem>
            </SidebarAccount>
          }
        >
          <NavLink href="#/" icon={<Glyph />} current>
            Overview
          </NavLink>
        </Sidebar>
      }
    >
      <h1>Overview</h1>
    </AppShell>
  )
}

describe('the laper sidebar', () => {
  test('keeps each place named by its word while it is folded to its icons', () => {
    document.documentElement.dataset.sidebar = 'collapsed'
    render(<Shell />)
    const [column] = screen.getAllByRole('navigation', { name: 'Navigation' })
    if (!column) throw new Error('No navigation landmark')
    expect(within(column).getByRole('link', { name: 'Overview' })).toBeTruthy()
  })

  test('heads the account’s menu with who is signed in', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const [account] = screen.getAllByRole('button', { name: /Jordan Lee/ })
    if (!account) throw new Error('No account button')
    await user.click(account)
    const menu = await screen.findByRole('menu')
    expect(within(menu).getByText('Jordan Lee')).toBeTruthy()
  })

  test('closes the narrow window’s panel once a choice is made in the account’s menu', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    await user.click(within(panel).getByRole('button', { name: /Jordan Lee/ }))
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})

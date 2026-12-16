import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { runInHead } from '../../../testing/page'
import { gone } from '../../../testing/queries'
import { RouterLink } from '../../../testing/router'
import { EACH_RESIZING_STYLE, EACH_STYLE } from '../../../testing/styles'
import { SIDEBAR_SCRIPT } from './sidebar'

const Glyph = () => <svg aria-hidden="true" />

/**
 * A window as wide as a style's sidebar is drawn beside the page in, or as narrow as its bar is
 * drawn in, as the sidebar asks the browser of it, until `resize` widens or narrows it and says
 * so to what listens.
 */
function windowIs(as: 'wide' | 'narrow') {
  let narrow = as === 'narrow'
  const listeners = new Set<() => void>()
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return narrow && query.includes('width <')
    },
    addEventListener: (_: 'change', listener: () => void) => listeners.add(listener),
    removeEventListener: (_: 'change', listener: () => void) => listeners.delete(listener),
  }))
  return {
    resize: (to: 'wide' | 'narrow') => {
      narrow = to === 'narrow'
      for (const listener of listeners) listener()
    },
  }
}

describe.each(EACH_STYLE)('an AppShell drawn by %s', (_, ui) => {
  const { AppShell, Sidebar, NavLink, NavButton, SidebarSearch, SidebarAccount, MenuLink, MenuItem } = ui

  /** An app's frame round its overview page: three places, a foot row, a search and who is signed in. */
  const app = (on: { search?: () => void; create?: () => void; signOut?: () => void } = {}) => (
    <AppShell
      sidebar={
        <Sidebar
          logo={<a href="#/">Acme</a>}
          search={<SidebarSearch label="Search" onClick={on.search} />}
          foot={
            <NavLink href="#/settings" icon={<Glyph />}>
              Settings
            </NavLink>
          }
          account={
            <SidebarAccount name="Test User" detail="Team plan">
              <MenuLink href="#/profile">Profile</MenuLink>
              <MenuItem onClick={on.signOut}>Sign out</MenuItem>
            </SidebarAccount>
          }
        >
          <NavLink href="#/" icon={<Glyph />} current>
            Overview
          </NavLink>
          <NavLink href="#/runs" icon={<Glyph />}>
            Runs
          </NavLink>
          <NavButton icon={<Glyph />} onClick={on.create}>
            New run
          </NavButton>
        </Sidebar>
      }
    >
      <h1>Overview</h1>
    </AppShell>
  )

  /** The sidebar's places beside the page, as a wide window shows them. */
  const column = () => {
    const [navigation] = screen.getAllByRole('navigation', { name: 'Navigation' })
    if (!navigation) throw new Error('No navigation landmark')
    return within(navigation)
  }

  test('shows the page as the main landmark, and the places in the navigation landmark', () => {
    render(app())
    expect(within(screen.getByRole('main')).getByRole('heading', { name: 'Overview' })).toBeTruthy()
    expect(column().getByRole('link', { name: 'Runs' }).getAttribute('href')).toBe('#/runs')
  })

  test('marks the page one is on, and only it', () => {
    render(app())
    expect(column().getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page')
    expect(column().getByRole('link', { name: 'Runs' }).hasAttribute('aria-current')).toBe(false)
  })

  test('keeps what a router’s link given as `render` says of where one is', () => {
    render(
      <AppShell
        sidebar={
          <Sidebar logo="Acme">
            <NavLink icon={<Glyph />} render={<a href="#/runs" aria-current="page" />}>
              Runs
            </NavLink>
          </Sidebar>
        }
      >
        <h1>Runs</h1>
      </AppShell>,
    )
    expect(column().getByRole('link', { name: 'Runs' }).getAttribute('aria-current')).toBe('page')
  })

  test('first takes Tab to a link that skips to the page', async () => {
    const user = userEvent.setup()
    render(app())
    await user.tab()
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(document.activeElement).toBe(skip)
    expect(skip.getAttribute('href')).toBe(`#${screen.getByRole('main').id}`)
  })

  test('folds from its button and opens again, saying which it is, and keeps it for the next visit', async () => {
    const user = userEvent.setup()
    render(app())
    const fold = screen.getByRole('button', { name: 'Collapse sidebar' })
    expect(fold.getAttribute('aria-expanded')).toBe('true')
    await user.click(fold)
    expect(document.documentElement.dataset.sidebar).toBe('collapsed')
    expect(localStorage.getItem('ui.sidebar')).toBe('collapsed')
    const open = screen.getByRole('button', { name: 'Expand sidebar' })
    expect(open.getAttribute('aria-expanded')).toBe('false')
    await user.click(open)
    expect(document.documentElement.dataset.sidebar).toBeUndefined()
    expect(localStorage.getItem('ui.sidebar')).toBeNull()
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeTruthy()
  })

  test('opens folded where it was left folded', () => {
    document.documentElement.dataset.sidebar = 'collapsed'
    render(app())
    expect(screen.getByRole('button', { name: 'Expand sidebar' }).getAttribute('aria-expanded')).toBe('false')
  })

  test('acts on a NavButton’s press, and submits no form it is in', async () => {
    const user = userEvent.setup()
    const create = vi.fn()
    const submit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(<form onSubmit={submit}>{app({ create })}</form>)
    await user.click(column().getByRole('button', { name: 'New run' }))
    expect(create).toHaveBeenCalledOnce()
    expect(submit).not.toHaveBeenCalled()
  })

  test('opens the search from its button, which names the keys that open it from anywhere', async () => {
    const user = userEvent.setup()
    const search = vi.fn()
    render(app({ search }))
    const [button] = screen.getAllByRole('button', { name: 'Search' })
    if (!button) throw new Error('No search button')
    expect(button.getAttribute('aria-keyshortcuts')?.split(' ')).toEqual(
      expect.arrayContaining(['Meta+K', 'Control+K']),
    )
    await user.click(button)
    expect(search).toHaveBeenCalledOnce()
  })

  test('opens the account’s menu from who is signed in, headed by their name, and does what is chosen', async () => {
    const user = userEvent.setup()
    const signOut = vi.fn()
    render(app({ signOut }))
    const [account] = screen.getAllByRole('button', { name: /Test User/ })
    if (!account) throw new Error('No account button')
    expect(account.getAttribute('aria-haspopup')).toBe('menu')
    await user.click(account)
    const menu = await screen.findByRole('menu')
    expect(within(menu).getByText('Test User')).toBeTruthy()
    expect(within(menu).getByRole('menuitem', { name: 'Profile' })).toBeTruthy()
    await user.click(within(menu).getByRole('menuitem', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalledOnce()
  })

  test('opens the same places in a panel from the narrow window’s menu button, which a place pressed closes', async () => {
    windowIs('narrow')
    const user = userEvent.setup()
    render(app())
    const menu = screen.getByRole('button', { name: 'Menu' })
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    await user.click(menu)
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    expect(within(panel).getByRole('link', { name: 'Overview' }).getAttribute('aria-current')).toBe('page')
    expect(within(panel).getByRole('link', { name: 'Settings' })).toBeTruthy()
    expect(within(panel).getByRole('button', { name: /Test User/ })).toBeTruthy()
    await user.click(within(panel).getByRole('link', { name: 'Runs' }))
    await gone('dialog')
  })

  test('closes the panel when a router’s link in it goes to its page, keeping the browser from following it', async () => {
    windowIs('narrow')
    const user = userEvent.setup()
    render(
      <AppShell
        sidebar={
          <Sidebar logo="Acme">
            <NavLink icon={<Glyph />} render={<RouterLink href="#/runs" />}>
              Runs
            </NavLink>
          </Sidebar>
        }
      >
        <h1>Overview</h1>
      </AppShell>,
    )
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    await user.click(within(panel).getByRole('link', { name: 'Runs' }))
    await gone('dialog')
  })

  test('keeps the panel open where a place’s own `onClick` keeps the press for itself', async () => {
    windowIs('narrow')
    const user = userEvent.setup()
    render(
      <AppShell
        sidebar={
          <Sidebar logo="Acme">
            <NavLink icon={<Glyph />} href="#/runs" onClick={(event) => event.preventDefault()}>
              Runs
            </NavLink>
          </Sidebar>
        }
      >
        <h1>Overview</h1>
      </AppShell>,
    )
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    await user.click(within(panel).getByRole('link', { name: 'Runs' }))
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeTruthy()
  })

  test('closes the panel when a NavButton in it is pressed, after doing what it does', async () => {
    windowIs('narrow')
    const user = userEvent.setup()
    const create = vi.fn()
    render(app({ create }))
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    await user.click(within(panel).getByRole('button', { name: 'New run' }))
    expect(create).toHaveBeenCalledOnce()
    await gone('dialog')
  })

  test('closes the panel when a choice is made in the account’s menu in it, after doing what it does', async () => {
    windowIs('narrow')
    const user = userEvent.setup()
    const signOut = vi.fn()
    render(app({ signOut }))
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    await user.click(within(panel).getByRole('button', { name: /Test User/ }))
    const menu = await screen.findByRole('menu')
    await user.click(within(menu).getByRole('menuitem', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalledOnce()
    await gone('dialog')
  })

  test('closes the panel from its close button, and gives the focus back to the menu button', async () => {
    windowIs('narrow')
    const user = userEvent.setup()
    render(app())
    const menu = screen.getByRole('button', { name: 'Menu' })
    await user.click(menu)
    const panel = await screen.findByRole('dialog', { name: 'Navigation' })
    await user.click(within(panel).getByRole('button', { name: 'Close' }))
    await gone('dialog')
    expect(document.activeElement).toBe(menu)
  })

  test('shuts the panel as the window widens past the narrow bar, and keeps it shut as it narrows again', async () => {
    const size = windowIs('narrow')
    const user = userEvent.setup()
    render(app())
    await user.click(screen.getByRole('button', { name: 'Menu' }))
    await screen.findByRole('dialog', { name: 'Navigation' })
    act(() => size.resize('wide'))
    await gone('dialog')
    act(() => size.resize('narrow'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: 'Menu' }).getAttribute('aria-expanded')).toBe('false')
  })
})

describe.each(EACH_RESIZING_STYLE)(
  'a Sidebar drawn by %s, folded by its keys and resized by its edge',
  (_, ui, made) => {
    const { AppShell, Sidebar, NavLink } = ui
    const { min, max, initial } = made.sidebar

    /** An app's frame round a page with a field on it. */
    const app = () => (
      <AppShell
        sidebar={
          <Sidebar logo="Acme">
            <NavLink href="#/" icon={<Glyph />} current>
              Overview
            </NavLink>
          </Sidebar>
        }
      >
        <h1>Overview</h1>
        <input aria-label="Title" />
      </AppShell>
    )

    const folded = () => document.documentElement.dataset.sidebar === 'collapsed'
    const edge = () => screen.getByRole('separator', { name: 'Resize Navigation' })
    const width = () => Number(edge().getAttribute('aria-valuenow'))
    const kept = () => localStorage.getItem('ui.sidebar-width')

    test('folds on Mod+[ and opens again on it, kept for the next visit', async () => {
      windowIs('wide')
      const user = userEvent.setup()
      render(app())
      await user.keyboard('{Control>}[[{/Control}')
      expect(folded()).toBe(true)
      expect(localStorage.getItem('ui.sidebar')).toBe('collapsed')
      await user.keyboard('{Meta>}[[{/Meta}')
      expect(folded()).toBe(false)
      expect(localStorage.getItem('ui.sidebar')).toBeNull()
    })

    test('leaves Mod+[ to a field the focus is in', async () => {
      windowIs('wide')
      const user = userEvent.setup()
      render(app())
      await user.click(screen.getByRole('textbox', { name: 'Title' }))
      await user.keyboard('{Control>}[[{/Control}')
      expect(folded()).toBe(false)
    })

    test('does not fold on Mod+[ while the window is too narrow for it beside the page', async () => {
      windowIs('narrow')
      const user = userEvent.setup()
      render(app())
      await user.keyboard('{Control>}[[{/Control}')
      expect(folded()).toBe(false)
    })

    test('is made wider and narrower from the keyboard by its edge, within its bounds, kept for the next visit', async () => {
      windowIs('wide')
      const user = userEvent.setup()
      render(app())
      expect(width()).toBe(initial)
      edge().focus()
      await user.keyboard('{ArrowRight}')
      expect(width()).toBe(initial + 10)
      expect(kept()).toBe(String(initial + 10))
      await user.keyboard('{End}{Shift>}{ArrowLeft}{/Shift}')
      expect(width()).toBe(max - 50)
      await user.keyboard('{Home}{ArrowLeft}')
      expect(width()).toBe(min)
      expect(kept()).toBe(String(min))
    })

    test('is dragged by its edge no wider and no narrower than its bounds', async () => {
      windowIs('wide')
      const user = userEvent.setup()
      render(app())
      await user.pointer([
        { keys: '[MouseLeft>]', target: edge(), coords: { clientX: initial } },
        { coords: { clientX: initial + 50 } },
      ])
      expect(width()).toBe(initial + 50)
      await user.pointer([{ coords: { clientX: 2000 } }, { keys: '[/MouseLeft]' }])
      expect(width()).toBe(max)
      expect(kept()).toBe(String(max))
      await user.pointer([
        { keys: '[MouseLeft>]', target: edge(), coords: { clientX: max } },
        { coords: { clientX: 0 } },
        { keys: '[/MouseLeft]' },
      ])
      expect(width()).toBe(min)
      expect(kept()).toBe(String(min))
    })

    test('stands at the width it was made on the visit before, and is given back its own by a double click on its edge', async () => {
      windowIs('wide')
      const user = userEvent.setup()
      localStorage.setItem('ui.sidebar-width', String(max - 20))
      runInHead(SIDEBAR_SCRIPT)
      render(app())
      expect(width()).toBe(max - 20)
      await user.dblClick(edge())
      expect(width()).toBe(initial)
      expect(kept()).toBeNull()
    })
  },
)

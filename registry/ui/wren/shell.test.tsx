import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { AppShell, NavLink, Sidebar } from './shell'

const Glyph = () => <svg aria-hidden="true" />

/** A window as wide as `narrow` says, as the sidebar asks the browser of it. */
const windowIs = ({ narrow }: { narrow: boolean }) =>
  vi.stubGlobal('matchMedia', () => ({ matches: narrow, addEventListener() {}, removeEventListener() {} }))

function Shell() {
  return (
    <AppShell
      sidebar={
        <Sidebar logo="Logo">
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
}

const folded = () => document.documentElement.dataset.sidebar === 'collapsed'

describe('a wren Sidebar', () => {
  test('folds on Mod+[ and opens again on it, kept for the next visit', async () => {
    windowIs({ narrow: false })
    const user = userEvent.setup()
    render(<Shell />)
    await user.keyboard('{Control>}[[{/Control}')
    expect(folded()).toBe(true)
    expect(localStorage.getItem('ui.sidebar')).toBe('collapsed')
    await user.keyboard('{Meta>}[[{/Meta}')
    expect(folded()).toBe(false)
    expect(localStorage.getItem('ui.sidebar')).toBeNull()
  })

  test('leaves Mod+[ to a field the focus is in', async () => {
    windowIs({ narrow: false })
    const user = userEvent.setup()
    render(<Shell />)
    await user.click(screen.getByRole('textbox', { name: 'Title' }))
    await user.keyboard('{Control>}[[{/Control}')
    expect(folded()).toBe(false)
  })

  test('does not fold on Mod+[ while the window is too narrow for it beside the page', async () => {
    windowIs({ narrow: true })
    const user = userEvent.setup()
    render(<Shell />)
    await user.keyboard('{Control>}[[{/Control}')
    expect(folded()).toBe(false)
  })

  test('is made wider and narrower from the keyboard by its edge, within 240 to 400px', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const edge = screen.getByRole('separator', { name: 'Resize Navigation' })
    expect(edge.getAttribute('aria-valuenow')).toBe('280')
    edge.focus()
    await user.keyboard('{ArrowRight}')
    expect(edge.getAttribute('aria-valuenow')).toBe('290')
    expect(localStorage.getItem('ui.sidebar-width')).toBe('290')
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}')
    expect(edge.getAttribute('aria-valuenow')).toBe('240')
    await user.keyboard('{End}')
    expect(edge.getAttribute('aria-valuenow')).toBe('400')
    expect(localStorage.getItem('ui.sidebar-width')).toBe('400')
    await user.keyboard('{Home}')
    expect(localStorage.getItem('ui.sidebar-width')).toBe('240')
  })

  test('is dragged by its edge no wider than 400px and no narrower than 240px', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const edge = screen.getByRole('separator', { name: 'Resize Navigation' })
    await user.pointer([{ keys: '[MouseLeft>]', target: edge, coords: { clientX: 280 } }, { coords: { clientX: 330 } }])
    expect(edge.getAttribute('aria-valuenow')).toBe('330')
    await user.pointer([{ coords: { clientX: 900 } }, { keys: '[/MouseLeft]' }])
    expect(edge.getAttribute('aria-valuenow')).toBe('400')
    expect(localStorage.getItem('ui.sidebar-width')).toBe('400')
    await user.pointer([
      { keys: '[MouseLeft>]', target: edge, coords: { clientX: 400 } },
      { coords: { clientX: 0 } },
      { keys: '[/MouseLeft]' },
    ])
    expect(localStorage.getItem('ui.sidebar-width')).toBe('240')
  })

  test('gives the sidebar back its own width on a double click on its edge', async () => {
    const user = userEvent.setup()
    localStorage.setItem('ui.sidebar-width', '360')
    document.documentElement.style.setProperty('--sidebar-width', '360px')
    render(<Shell />)
    const edge = screen.getByRole('separator', { name: 'Resize Navigation' })
    expect(edge.getAttribute('aria-valuenow')).toBe('360')
    await user.dblClick(edge)
    expect(edge.getAttribute('aria-valuenow')).toBe('280')
    expect(localStorage.getItem('ui.sidebar-width')).toBeNull()
  })
})

import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import type { CommandGroup } from './command'
import { CommandPalette, useCommandShortcut } from './command'

// The router restores the scroll on each page it opens, which jsdom, drawing no layout, has none of.
beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** Made-up things to find, two kinds of them. */
const THINGS = [
  { kind: 'Fruit', id: 1, name: 'Apple', detail: 'red' },
  { kind: 'Fruit', id: 2, name: 'Apricot', detail: null },
  { kind: 'Tool', id: 3, name: 'Axe', detail: 'sharp' },
]

const groupsFor = (term: string): CommandGroup[] =>
  ['Fruit', 'Tool']
    .map((kind) => ({
      key: kind,
      label: kind,
      items: THINGS.filter((each) => each.kind === kind && each.name.toLowerCase().includes(term.toLowerCase())).map(
        (each) => ({
          key: String(each.id),
          title: each.name,
          description: each.detail,
          link: { to: '/things/$thingId', params: { thingId: each.id } } as const,
        }),
      ),
    }))
    .filter((group) => group.items.length > 0)

function Palette(props: { searching?: boolean }) {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  useCommandShortcut(() => setOpen((was) => !was))
  return (
    <>
      <output data-testid="open">{String(open)}</output>
      <CommandPalette
        aria-label="Find"
        open={open}
        onOpenChange={setOpen}
        onClosed={() => setTerm('')}
        term={term}
        onTermChange={setTerm}
        groups={term.trim() && !props.searching ? groupsFor(term) : []}
        searching={props.searching ?? false}
        placeholder="Name"
        hint="Find a fruit or a tool"
        empty="Nothing found"
      />
    </>
  )
}

/** The palette on a page of its own, with the page its results open (one of the site's, as a link is typed by them). */
function renderPalette(props: { searching?: boolean } = {}) {
  const root = createRootRoute({ component: () => <Palette {...props} /> })
  const home = createRoute({ getParentRoute: () => root, path: '/' })
  const thing = createRoute({ getParentRoute: () => root, path: '/things/$thingId' })
  const router = createRouter({
    routeTree: root.addChildren([home, thing]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  })
  render(<RouterProvider router={router} />)
  return router
}

const isOpen = () => screen.getByTestId('open').textContent === 'true'
const field = () => screen.findByRole('combobox', { name: 'Find' })
/** What the palette says to assistive technology: its status line and, with nothing listed, its Empty (Base UI ends it with a word joiner). */
const announced = () =>
  screen
    .getAllByRole('status')
    .map((each) => each.textContent?.replace('\u2060', ''))
    .filter(Boolean)
const highlighted = () =>
  screen.getAllByRole('option').find((each) => each.hasAttribute('data-highlighted'))?.textContent

describe('the command palette', () => {
  test('opens and closes on Ctrl+K, its field focused, saying what it finds before anything is typed', async () => {
    const user = userEvent.setup()
    renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    expect(await field()).toBe(document.activeElement)
    expect(announced()).toEqual(['Find a fruit or a tool'])
    await user.keyboard('{Control>}k{/Control}')
    expect(isOpen()).toBe(false)
  })

  test('lists what is found in a group each, as links, the first highlighted and what matched marked', async () => {
    const user = userEvent.setup()
    renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')

    expect(await screen.findByText('Fruit')).toBeTruthy()
    expect(screen.queryByText('Tool')).toBeNull()
    const apple = screen.getByRole('option', { name: /Apple/ })
    expect(apple.tagName).toBe('A')
    expect(apple.getAttribute('href')).toBe('/things/1')
    expect(highlighted()).toMatch(/^Apple/)
    expect([...document.querySelectorAll('mark')].map((each) => each.textContent)).toEqual(['Ap', 'Ap'])
    expect(announced()).toEqual(['2 results'])
  })

  test('opens the highlighted result on Enter, and closes', async () => {
    const user = userEvent.setup()
    const router = renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'a')
    await screen.findByRole('option', { name: /Axe/ })
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(highlighted()).toMatch(/^Axe/)

    await user.keyboard('{Enter}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/things/3'))
    expect(isOpen()).toBe(false)
  })

  test('opens the highlighted result in a new tab on Ctrl+Enter, and stays open', async () => {
    const user = userEvent.setup()
    const opened = vi.spyOn(window, 'open').mockReturnValue(null)
    const router = renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'axe')
    await screen.findByRole('option', { name: /Axe/ })

    await user.keyboard('{Control>}{Enter}{/Control}')
    expect(opened).toHaveBeenCalledWith('/things/3', '_blank', 'noopener')
    expect(router.state.location.pathname).toBe('/')
    expect(isOpen()).toBe(true)
  })

  test('says it is searching, and once that nothing was found', async () => {
    const user = userEvent.setup()
    renderPalette({ searching: true })
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')
    expect(announced()[0]).toBe('Searching')
    cleanup()

    renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'zzz')
    await waitFor(() => expect(announced()).toEqual(['Nothing found']))
  })

  test('closes on Escape, emptied for the next time', async () => {
    const user = userEvent.setup()
    renderPalette()
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('combobox', { name: 'Find' })).toBeNull())
    await user.keyboard('{Control>}k{/Control}')
    expect(((await field()) as HTMLInputElement).value).toBe('')
  })
})

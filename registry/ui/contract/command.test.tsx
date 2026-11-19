import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../styles'
import { EACH_STYLE } from '../../../testing/styles'
import type { CommandGroup } from './command'
import { useCommandShortcut } from './command'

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

/** A router's link, as palette is handed one: an `<a>`, which a press on here follows through its `onClick`. */
function RouterLink(props: React.ComponentProps<'a'>) {
  return <a {...props} data-router="" />
}

/**
 * What a search for `term` finds, a group for each kind. Fruit opens by its address; a tool by
 * a router's link, here an `<a>` whose press `followed` hears in place of a router.
 */
const groupsFor = (term: string, followed: (id: number) => void): CommandGroup[] =>
  ['Fruit', 'Tool']
    .map((kind) => ({
      key: kind,
      label: kind,
      items: THINGS.filter((each) => each.kind === kind && each.name.toLowerCase().includes(term.toLowerCase())).map(
        (each) =>
          each.kind === 'Fruit'
            ? {
                key: String(each.id),
                title: each.name,
                description: each.detail,
                icon: <svg data-testid={`icon ${each.id}`} />,
                href: `/things/${each.id}`,
              }
            : {
                key: String(each.id),
                title: each.name,
                description: each.detail,
                render: (
                  <RouterLink
                    href={`/things/${each.id}`}
                    onClick={(event) => {
                      event.preventDefault()
                      followed(each.id)
                    }}
                  />
                ),
              },
      ),
    }))
    .filter((group) => group.items.length > 0)

function Palette(props: { ui: Style; searching?: boolean; followed?: (id: number) => void }) {
  const { ui, searching = false, followed = () => {} } = props
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  useCommandShortcut(() => setOpen((was) => !was))
  return (
    <>
      <output data-testid="open">{String(open)}</output>
      <ui.CommandPalette
        aria-label="Find"
        open={open}
        onOpenChange={setOpen}
        onClosed={() => setTerm('')}
        term={term}
        onTermChange={setTerm}
        groups={term.trim() && !searching ? groupsFor(term, followed) : []}
        searching={searching}
        placeholder="Name"
        hint="Find a fruit or a tool"
        empty="Nothing found"
      />
    </>
  )
}

const isOpen = () => screen.getByTestId('open').textContent === 'true'
const field = () => screen.findByRole('combobox', { name: 'Find' })
/** What the palette says to assistive technology: its status line and, with nothing listed, its Empty (Base UI ends it with a word joiner). */
const announced = () =>
  screen
    .getAllByRole('status')
    .map((each) => each.textContent?.replace('⁠', ''))
    .filter(Boolean)
const highlighted = () =>
  screen.getAllByRole('option').find((each) => each.hasAttribute('data-highlighted'))?.textContent

describe.each(EACH_STYLE)('a CommandPalette drawn by %s', (_, ui) => {
  test('opens and closes on Ctrl+K, its field focused, saying what it finds before anything is typed', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    const found = await field()
    await waitFor(() => expect(document.activeElement).toBe(found))
    expect(announced()).toEqual(['Find a fruit or a tool'])
    await user.keyboard('{Control>}k{/Control}')
    expect(isOpen()).toBe(false)
  })

  test('lists what is found in a group each, each a link, the first highlighted', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')

    expect(await screen.findByText('Fruit')).toBeTruthy()
    expect(screen.queryByText('Tool')).toBeNull()
    const apple = screen.getByRole('option', { name: /Apple/ })
    expect(apple.tagName).toBe('A')
    expect(apple.getAttribute('href')).toBe('/things/1')
    expect(highlighted()).toMatch(/^Apple/)
    expect(announced()).toEqual(['2 results'])
  })

  test('draws a result’s icon before its title, drawn only, its name its title alone', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'apple')
    const apple = await screen.findByRole('option', { name: /Apple/ })
    const icon = screen.getByTestId('icon 1')
    expect(apple.contains(icon)).toBe(true)
    expect(icon.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(icon.compareDocumentPosition(screen.getByText('Apple')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test("is the router's link where a result gives one, opened on Enter, and closes", async () => {
    const user = userEvent.setup()
    const followed = vi.fn()
    render(<Palette ui={ui} followed={followed} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'a')
    const axe = await screen.findByRole('option', { name: /Axe/ })
    expect(axe.hasAttribute('data-router')).toBe(true)
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(highlighted()).toMatch(/^Axe/)

    await user.keyboard('{Enter}')
    expect(followed).toHaveBeenCalledWith(3)
    await waitFor(() => expect(isOpen()).toBe(false))
  })

  test('opens the highlighted result in a new tab on Ctrl+Enter, and stays open', async () => {
    const user = userEvent.setup()
    const opened = vi.spyOn(window, 'open').mockReturnValue(null)
    const followed = vi.fn()
    render(<Palette ui={ui} followed={followed} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'axe')
    await screen.findByRole('option', { name: /Axe/ })

    await user.keyboard('{Control>}{Enter}{/Control}')
    expect(opened).toHaveBeenCalledWith(`${location.origin}/things/3`, '_blank', 'noopener')
    expect(followed).not.toHaveBeenCalled()
    expect(isOpen()).toBe(true)
  })

  test('says it is searching, and once that nothing was found', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} searching />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')
    expect(announced()[0]).toBe('Searching')
    cleanup()

    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'zzz')
    await waitFor(() => expect(announced()).toEqual(['Nothing found']))
  })

  test('closes on Escape, emptied for the next time', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('combobox', { name: 'Find' })).toBeNull())
    await user.keyboard('{Control>}k{/Control}')
    expect(((await field()) as HTMLInputElement).value).toBe('')
  })
})

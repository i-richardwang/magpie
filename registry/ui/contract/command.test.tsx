import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { announced, scrollNameOf } from '../../../testing/queries'
import { RouterLink } from '../../../testing/router'
import { EACH_STYLE } from '../../../testing/styles'
import type { CommandGroup } from './command'
import { useCommandShortcut } from './command'
import type { Style } from './components'

/** Made-up things to find, two kinds of them. */
const THINGS = [
  { kind: 'Fruit', id: 1, name: 'Apple', detail: 'red' },
  { kind: 'Fruit', id: 2, name: 'Apricot', detail: undefined },
  { kind: 'Tool', id: 3, name: 'Axe', detail: 'sharp' },
]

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
                render: <RouterLink href={`/things/${each.id}`} onFollow={() => followed(each.id)} />,
              },
      ),
    }))
    .filter((group) => group.items.length > 0)

function Palette(props: { ui: Style; searching?: boolean; followed?: (id: number) => void }) {
  const { ui, searching = false, followed = () => {} } = props
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  useCommandShortcut(() => setOpen(true))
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
const litTitle = () => screen.getAllByRole('option').find((each) => each.hasAttribute('data-highlighted'))?.textContent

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
    expect(litTitle()).toMatch(/^Apple/)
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
    expect(litTitle()).toMatch(/^Axe/)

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

  test('leaves Ctrl+Enter to an input method composing a word', async () => {
    const user = userEvent.setup()
    const opened = vi.spyOn(window, 'open').mockReturnValue(null)
    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'axe')
    await screen.findByRole('option', { name: /Axe/ })
    fireEvent.keyDown(await field(), { key: 'Enter', ctrlKey: true, isComposing: true })
    expect(opened).not.toHaveBeenCalled()
  })

  test('opens once while Ctrl+K is held, and stays open', async () => {
    render(<Palette ui={ui} />)
    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    const found = await field()
    await waitFor(() => expect(document.activeElement).toBe(found))
    for (let held = 0; held < 3; held++) fireEvent.keyDown(found, { key: 'k', ctrlKey: true, repeat: true })
    expect(isOpen()).toBe(true)
  })

  test('does not open over a dialog, whose keys Ctrl+K are while it is open', () => {
    render(
      <>
        <Palette ui={ui} />
        <ui.Dialog open title="Rename project" onOpenChange={() => {}}>
          <input aria-label="Name" />
        </ui.Dialog>
      </>,
    )
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Name' }), { key: 'k', ctrlKey: true })
    expect(isOpen()).toBe(false)
  })

  test('scrolls its results under a name of its own for the router', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')
    expect(scrollNameOf(await screen.findByRole('listbox'))).toBeTruthy()
  })

  test('says it is searching, its results busy, and once that nothing was found', async () => {
    const user = userEvent.setup()
    render(<Palette ui={ui} searching />)
    await user.keyboard('{Control>}k{/Control}')
    await user.type(await field(), 'ap')
    expect(announced()[0]).toBe('Searching')
    expect(screen.getByRole('listbox').getAttribute('aria-busy')).toBe('true')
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

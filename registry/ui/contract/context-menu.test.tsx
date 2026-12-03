import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { pressOverWindow } from '../../../testing/modal'
import { gone, nextFrame } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'

/**
 * Drafts, each a row whose name is a link, under a ContextMenu whose Delete deletes the row, and
 * a field for a note on it. `first` is the menu's first row: Rename, or a disabled Move.
 */
function Drafts({ ui: { ContextMenu, MenuItem }, first = 'Rename' }: { ui: Style; first?: 'Rename' | 'Move' }) {
  const [drafts, setDrafts] = useState(['Ada', 'Bo', 'Cy'])
  return drafts.map((draft) => (
    <ContextMenu
      key={draft}
      menu={
        <>
          <MenuItem disabled={first === 'Move'}>{first}</MenuItem>
          <MenuItem>Duplicate</MenuItem>
          <MenuItem onClick={() => setDrafts((all) => all.filter((each) => each !== draft))}>Delete</MenuItem>
        </>
      }
    >
      <p>
        <a href={`#/drafts/${draft}`}>{draft}</a>
        <input aria-label={`Note on ${draft}`} />
      </p>
    </ContextMenu>
  ))
}

/** Longer than Base UI holds a touch before it opens a context menu (500ms). */
const LONGER_THAN_A_LONG_PRESS = 600

/** Waits for the keyboard to be on the menu's row of this name: focused, and lit. */
const onRow = (name: string) =>
  waitFor(() => {
    const row = screen.getByRole('menuitem', { name })
    expect(document.activeElement).toBe(row)
    expect(row.hasAttribute('data-highlighted')).toBe(true)
  })

describe.each(EACH_STYLE)('a ContextMenu drawn by %s', (_, ui) => {
  const { ContextMenu, MenuItem, MenuLink, MenuSeparator } = ui
  /** A card whose right click opens Open, Rename, a line, and Delete. */
  const card = (
    props: { rename?: () => void; disabled?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void } = {},
  ) => (
    <ContextMenu
      disabled={props.disabled}
      open={props.open}
      onOpenChange={props.onOpenChange}
      menu={
        <>
          <MenuLink href="#/drafts/spring">Open</MenuLink>
          <MenuItem onClick={props.rename}>Rename</MenuItem>
          <MenuSeparator />
          <MenuItem variant="danger">Delete</MenuItem>
        </>
      }
    >
      <article>Spring catalogue</article>
    </ContextMenu>
  )
  const renderCard = (props?: Parameters<typeof card>[0]) => render(card(props))

  const rightClick = () => fireEvent.contextMenu(screen.getByText('Spring catalogue'), { clientX: 40, clientY: 20 })

  test('shows what it covers, and opens nothing until a right click', () => {
    renderCard()
    expect(screen.getByText('Spring catalogue')).toBeTruthy()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  test('opens on a right click, keeping the browser’s own menu away, with its rows as a Menu’s', async () => {
    const onOpenChange = vi.fn()
    renderCard({ onOpenChange })
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 40, clientY: 20 })
    fireEvent(screen.getByText('Spring catalogue'), event)
    const menu = await screen.findByRole('menu')
    expect(event.defaultPrevented).toBe(true)
    expect(onOpenChange).toHaveBeenLastCalledWith(true, expect.anything())
    expect(menu.contains(screen.getByRole('menuitem', { name: 'Rename' }))).toBe(true)
    expect(menu.contains(screen.getByRole('separator'))).toBe(true)
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toBeTruthy()
    expect(screen.getByRole('menuitem', { name: 'Open' }).getAttribute('href')).toBe('#/drafts/spring')
  })

  test('opens on a long press on a touch screen', async () => {
    renderCard()
    fireEvent.touchStart(screen.getByText('Spring catalogue'), { touches: [{ clientX: 40, clientY: 20 }] })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(await screen.findByRole('menu')).toBeTruthy()
  })

  test('acts once on a chosen row and closes', async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    renderCard({ rename })
    rightClick()
    await screen.findByRole('menu')
    await user.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(rename).toHaveBeenCalledOnce()
    await gone('menu')
  })

  test('closes on Escape, having done nothing', async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    renderCard({ rename })
    rightClick()
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    await gone('menu')
    expect(rename).not.toHaveBeenCalled()
  })

  test('is modal while open: a press outside only closes it', async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    renderCard({ rename })
    rightClick()
    await screen.findByRole('menu')
    await pressOverWindow(user)
    await gone('menu')
    expect(rename).not.toHaveBeenCalled()
  })

  test('shows what the app holds, and only asks to open or close', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = renderCard({ open: false, onOpenChange })
    rightClick()
    await waitFor(() => expect(onOpenChange.mock.lastCall?.[0]).toBe(true))
    expect(screen.queryByRole('menu')).toBeNull()
    rerender(card({ open: true, onOpenChange }))
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toBeTruthy()
  })

  test('opens nothing while disabled, and leaves the browser its own menu', async () => {
    renderCard({ disabled: true })
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    fireEvent(screen.getByText('Spring catalogue'), event)
    await nextFrame()
    expect(screen.queryByRole('menu')).toBeNull()
    expect(event.defaultPrevented).toBe(false)
  })

  test('opens on Shift+F10 at what has the focus in it, its first row lit, holding back the browser’s own', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <ContextMenu onOpenChange={onOpenChange} menu={<MenuItem>Rename</MenuItem>}>
        <a href="#/drafts/spring">Spring catalogue</a>
      </ContextMenu>,
    )
    await user.tab()
    expect(fireEvent.keyDown(document.activeElement as Element, { key: 'F10', shiftKey: true })).toBe(false)
    await onRow('Rename')
    expect(onOpenChange).toHaveBeenLastCalledWith(true, expect.anything())
  })

  test('opens on the ContextMenu key, its first row that can be chosen lit', async () => {
    const user = userEvent.setup()
    render(<Drafts ui={ui} first="Move" />)
    await user.tab()
    await user.keyboard('{ContextMenu}')
    await onRow('Duplicate')
  })

  test('closes on Escape, giving the focus back to what had it', async () => {
    const user = userEvent.setup()
    render(<Drafts ui={ui} />)
    const link = screen.getByRole('link', { name: 'Bo' })
    link.focus()
    await user.keyboard('{Shift>}{F10}{/Shift}')
    await onRow('Rename')
    await user.keyboard('{Escape}')
    await gone('menu')
    expect(document.activeElement).toBe(link)
  })

  test('gives the focus, where its choice deleted the row that had it, to the next row', async () => {
    const user = userEvent.setup()
    render(<Drafts ui={ui} />)
    screen.getByRole('link', { name: 'Bo' }).focus()
    await user.keyboard('{Shift>}{F10}{/Shift}')
    await onRow('Rename')
    await user.keyboard('{ArrowDown}{ArrowDown}')
    await onRow('Delete')
    await user.keyboard('{Enter}')
    await gone('menu')
    expect(screen.queryByRole('link', { name: 'Bo' })).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Cy' })))
  })

  test('leaves the keys to a field in it, and the browser its own menu of edits', async () => {
    render(<Drafts ui={ui} />)
    const field = screen.getByRole('textbox', { name: 'Note on Bo' })
    field.focus()
    expect(fireEvent.keyDown(field, { key: 'F10', shiftKey: true })).toBe(true)
    expect(fireEvent.keyDown(field, { key: 'ContextMenu' })).toBe(true)
    await nextFrame()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  /** Opens, by the keys, a row's own Menu inside the area, whose popup is drawn elsewhere: its row Duplicate. */
  const openRowMenu = async () => {
    const user = userEvent.setup()
    const { Menu, IconButton } = ui
    render(
      <ContextMenu menu={<MenuItem>Rename</MenuItem>}>
        <Menu trigger={<IconButton label="More actions on Bo" icon={<svg />} />}>
          <MenuItem>Duplicate</MenuItem>
        </Menu>
      </ContextMenu>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    await onRow('Duplicate')
    return screen.getByRole('menuitem', { name: 'Duplicate' })
  }

  test('leaves its keys to a menu opened from within it', async () => {
    const row = await openRowMenu()
    expect(fireEvent.keyDown(row, { key: 'F10', shiftKey: true })).toBe(true)
    await nextFrame()
    expect(screen.queryByRole('menuitem', { name: 'Rename' })).toBeNull()
    expect(document.activeElement).toBe(row)
  })

  test('leaves a right click in a menu opened from within it to that menu, and the browser', async () => {
    const row = await openRowMenu()
    expect(fireEvent.contextMenu(row)).toBe(true)
    await nextFrame()
    expect(screen.queryByRole('menuitem', { name: 'Rename' })).toBeNull()
    expect(document.activeElement).toBe(row)
  })

  test('leaves a long press in a menu opened from within it to that menu', async () => {
    const row = await openRowMenu()
    fireEvent.touchStart(row, { touches: [{ clientX: 4, clientY: 4 }] })
    await act(() => new Promise<void>((done) => setTimeout(done, LONGER_THAN_A_LONG_PRESS)))
    expect(screen.queryByRole('menuitem', { name: 'Rename' })).toBeNull()
    expect(document.activeElement).toBe(row)
  })

  test('opens on no key of a word being composed, nor on a key held down', async () => {
    render(<Drafts ui={ui} />)
    const link = screen.getByRole('link', { name: 'Bo' })
    link.focus()
    fireEvent.keyDown(link, { key: 'ContextMenu', isComposing: true })
    fireEvent.keyDown(link, { key: 'ContextMenu', repeat: true })
    await nextFrame()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  test('opens nothing on its keys while disabled, and leaves them to the browser', async () => {
    render(
      <ContextMenu disabled menu={<MenuItem>Rename</MenuItem>}>
        <a href="#/drafts/spring">Spring catalogue</a>
      </ContextMenu>,
    )
    const link = screen.getByRole('link', { name: 'Spring catalogue' })
    link.focus()
    expect(fireEvent.keyDown(link, { key: 'F10', shiftKey: true })).toBe(true)
    await nextFrame()
    expect(screen.queryByRole('menu')).toBeNull()
  })

  test('shows no other menu over itself, on a right click or its key’s release', async () => {
    const user = userEvent.setup()
    render(<Drafts ui={ui} />)
    screen.getByRole('link', { name: 'Bo' }).focus()
    await user.keyboard('{ContextMenu}')
    await onRow('Rename')
    const row = screen.getByRole('menuitem', { name: 'Rename' })
    expect(fireEvent.contextMenu(row)).toBe(false)
    expect(screen.getAllByRole('menu')).toHaveLength(1)
  })
})

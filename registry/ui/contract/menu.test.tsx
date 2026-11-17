import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Menu drawn by %s', (_, { Menu, MenuItem, MenuLink, MenuSeparator, Button }) => {
  /** A menu of three actions, one of them disabled, opened from a plain button. */
  const renderMenu = (actions: { rename?: () => void; archive?: () => void; remove?: () => void } = {}) =>
    render(
      <Menu
        trigger={
          <button type="button" aria-label="More">
            …
          </button>
        }
      >
        <MenuItem onClick={actions.rename}>Rename</MenuItem>
        <MenuItem onClick={actions.archive} disabled>
          Archive
        </MenuItem>
        <MenuSeparator />
        <MenuItem onClick={actions.remove} variant="danger" icon={<svg />}>
          Delete
        </MenuItem>
      </Menu>,
    )

  /** A press opens the menu on the frame after it, as Base UI waits for the trigger to take focus. */
  const press = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
    await user.click(screen.getByRole('button', { name }))
    return screen.findByRole('menu')
  }

  const gone = () => waitFor(() => expect(screen.queryByRole('menu')).toBeNull())

  test('keeps its trigger’s role and name, which says it opens a menu and whether it is open', async () => {
    const user = userEvent.setup()
    renderMenu()
    const trigger = screen.getByRole('button', { name: 'More' })
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('menu')).toBeNull()
    await press(user, 'More')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
  })

  test('holds its actions as menu items by their labels, and its separator as one', async () => {
    const user = userEvent.setup()
    renderMenu()
    const menu = await press(user, 'More')
    expect(menu.contains(screen.getByRole('menuitem', { name: 'Rename' }))).toBe(true)
    expect(screen.getByRole('menuitem', { name: 'Archive' }).getAttribute('aria-disabled')).toBe('true')
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toBeTruthy()
    expect(menu.contains(screen.getByRole('separator'))).toBe(true)
  })

  test('acts once on a chosen item and closes', async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    renderMenu({ rename })
    const trigger = screen.getByRole('button', { name: 'More' })
    await press(user, 'More')
    await user.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(rename).toHaveBeenCalledOnce()
    await gone()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  test('does nothing for a disabled item, and stays open', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const archive = vi.fn()
    renderMenu({ archive })
    await press(user, 'More')
    await user.click(screen.getByRole('menuitem', { name: 'Archive' }))
    expect(archive).not.toHaveBeenCalled()
    expect(screen.getByRole('menu')).toBeTruthy()
  })

  test('is worked by the keys: the arrows move, Enter chooses, and does nothing on a disabled item', async () => {
    const user = userEvent.setup()
    const archive = vi.fn()
    const remove = vi.fn()
    renderMenu({ archive, remove })
    const trigger = screen.getByRole('button', { name: 'More' })
    await user.tab()
    expect(document.activeElement).toBe(trigger)
    await user.keyboard('{Enter}')
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Rename' })))
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Archive' }))
    await user.keyboard('{Enter}')
    expect(archive).not.toHaveBeenCalled()
    expect(screen.getByRole('menu')).toBeTruthy()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Delete' }))
    await user.keyboard('{Enter}')
    expect(remove).toHaveBeenCalledOnce()
    await gone()
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  test('closes on Escape and gives focus back to its trigger', async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    renderMenu({ rename })
    const trigger = screen.getByRole('button', { name: 'More' })
    await press(user, 'More')
    await waitFor(() => expect(screen.getByRole('menu').contains(document.activeElement)).toBe(true))
    await user.keyboard('{Escape}')
    await gone()
    expect(document.activeElement).toBe(trigger)
    expect(rename).not.toHaveBeenCalled()
  })

  test('is modal while open: a press outside only closes it', async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    renderMenu({ rename })
    await press(user, 'More')
    // While it is open Base UI lays a layer over the whole window, so a press outside lands on
    // that, never on what is under it.
    const [layer] = screen.getAllByRole('presentation', { hidden: true })
    if (!layer) throw new Error('No layer over the page to press')
    expect(layer.style.position, 'a layer over the whole window').toBe('fixed')
    expect(layer.style.inset, 'a layer over the whole window').toBe('0px')
    await user.click(layer)
    await gone()
    expect(rename).not.toHaveBeenCalled()
  })

  test("opens from the style's own Button, which keeps its role, name and type", async () => {
    const user = userEvent.setup()
    const rename = vi.fn()
    render(
      <Menu trigger={<Button>Actions</Button>} side="top" align="end">
        <MenuItem onClick={rename}>Rename</MenuItem>
      </Menu>,
    )
    const trigger = screen.getByRole('button', { name: 'Actions' })
    expect(trigger.getAttribute('type')).toBe('button')
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu')
    await press(user, 'Actions')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    await user.click(screen.getByRole('menuitem', { name: 'Rename' }))
    expect(rename).toHaveBeenCalledOnce()
    await gone()
  })

  test('shows what the app holds, and only asks to open or close', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender } = render(
      <Menu trigger={<Button>Actions</Button>} open={false} onOpenChange={onOpenChange}>
        <MenuItem>Rename</MenuItem>
      </Menu>,
    )
    await user.click(screen.getByRole('button', { name: 'Actions' }))
    await waitFor(() => expect(onOpenChange.mock.lastCall?.[0]).toBe(true))
    expect(screen.queryByRole('menu')).toBeNull()
    rerender(
      <Menu trigger={<Button>Actions</Button>} open onOpenChange={onOpenChange}>
        <MenuItem>Rename</MenuItem>
      </Menu>,
    )
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toBeTruthy()
  })

  test('holds a link as a link, with its address, and closes as it is followed', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <Menu trigger={<Button>Account</Button>}>
        <MenuLink href="/settings" onClick={onClick}>
          Settings
        </MenuLink>
      </Menu>,
    )
    await press(user, 'Account')
    const link = screen.getByRole('menuitem', { name: 'Settings' })
    expect(screen.getByRole('menu').contains(link)).toBe(true)
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/settings')
    await user.click(link)
    expect(onClick).toHaveBeenCalledOnce()
    await gone()
  })

  test("is the router's link where one is given, in its place and with what it was given", async () => {
    const user = userEvent.setup()
    render(
      <Menu trigger={<Button>Account</Button>}>
        <MenuLink render={<a href="/settings" data-router="" />}>Settings</MenuLink>
      </Menu>,
    )
    await press(user, 'Account')
    const link = screen.getByRole('menuitem', { name: 'Settings' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/settings')
    expect(link.hasAttribute('data-router')).toBe(true)
  })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { pressOverWindow } from '../../../testing/modal'
import { gone, nextFrame } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('a ContextMenu drawn by %s', (_, { ContextMenu, MenuItem, MenuLink, MenuSeparator }) => {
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
})

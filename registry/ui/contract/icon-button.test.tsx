import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const Glyph = () => <svg data-testid="glyph" aria-hidden="true" />

describe.each(EACH_STYLE)('an IconButton drawn by %s', (_, { IconButton, Menu, MenuItem }) => {
  test('is a button named by its label, showing its icon, that does not submit the form it is in', () => {
    render(<IconButton label="Refresh" icon={<Glyph />} />)
    const button = screen.getByRole('button', { name: 'Refresh' })
    expect(button.getAttribute('type')).toBe('button')
    expect(button.contains(screen.getByTestId('glyph'))).toBe(true)
  })

  test('says the shortcut that does what it does', () => {
    render(<IconButton label="Refresh" icon={<Glyph />} keys={['mod', 'R']} />)
    expect(screen.getByRole('button', { name: 'Refresh' }).getAttribute('aria-keyshortcuts')).toBe('Meta+R Control+R')
  })

  test('submits when it is told to', () => {
    render(<IconButton label="Send" icon={<Glyph />} type="submit" />)
    expect(screen.getByRole('button', { name: 'Send' }).getAttribute('type')).toBe('submit')
  })

  test('shows its label in a tooltip while it has the keyboard’s focus', async () => {
    const user = userEvent.setup()
    render(<IconButton label="Refresh" icon={<Glyph />} />)
    await user.tab()
    expect(await screen.findByText('Refresh')).toBeTruthy()
  })

  test('acts when pressed, by the pointer or the keyboard', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<IconButton label="Refresh" icon={<Glyph />} onClick={onClick} />)
    await user.click(screen.getByRole('button', { name: 'Refresh' }))
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  test('stays in the Tab order while disabled, said to be unavailable, does nothing when pressed, and still shows its tooltip', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<IconButton label="Refresh" icon={<Glyph />} disabled onClick={onClick} />)
    await user.tab()
    const button = screen.getByRole('button', { name: 'Refresh' })
    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    await user.keyboard('{Enter}')
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
    expect(await screen.findByText('Refresh')).toBeTruthy()
  })

  test('says in its name that work is under way while loading, the sign of it in the icon’s place, and takes no press', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onClick = vi.fn()
    const { rerender } = render(<IconButton label="Refresh" icon={<Glyph />} onClick={onClick} />)
    await user.tab()
    rerender(<IconButton label="Refresh" icon={<Glyph />} onClick={onClick} loading />)
    const button = screen.getByRole('button', { name: 'Refresh in progress' })
    expect(document.activeElement).toBe(button)
    expect(screen.queryByTestId('glyph')).toBeNull()
    await user.keyboard('{Enter}')
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  test('is a toggle where it is told whether it is pressed', () => {
    const { rerender } = render(<IconButton label="Compare" icon={<Glyph />} />)
    expect(screen.getByRole('button', { name: 'Compare' }).hasAttribute('aria-pressed')).toBe(false)
    rerender(<IconButton label="Compare" icon={<Glyph />} pressed={false} />)
    expect(screen.getByRole('button', { name: 'Compare', pressed: false })).toBeTruthy()
    rerender(<IconButton label="Compare" icon={<Glyph />} pressed />)
    expect(screen.getByRole('button', { name: 'Compare', pressed: true })).toBeTruthy()
  })

  test('can be the trigger of a Menu', async () => {
    const user = userEvent.setup()
    render(
      <Menu trigger={<IconButton label="More" icon={<Glyph />} />}>
        <MenuItem>Export</MenuItem>
      </Menu>,
    )
    const more = screen.getByRole('button', { name: 'More' })
    expect(more.getAttribute('aria-haspopup')).toBe('menu')
    await user.click(more)
    expect(await screen.findByRole('menuitem', { name: 'Export' })).toBeTruthy()
  })
})

describe.each(EACH_STYLE)('an IconButtonLink drawn by %s', (_, { IconButtonLink }) => {
  test('is a link named by its label, showing its icon, and nothing of a button', () => {
    render(<IconButtonLink label="Open report" icon={<Glyph />} href="/reports/1" />)
    const link = screen.getByRole('link', { name: 'Open report' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/reports/1')
    expect(link.hasAttribute('type')).toBe(false)
    expect(link.contains(screen.getByTestId('glyph'))).toBe(true)
  })

  test("is the router's link where one is given, in its place and with what it was given", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <IconButtonLink
        label="Open report"
        icon={<Glyph />}
        render={<a href="/reports/1" data-router="" />}
        onClick={onClick}
      />,
    )
    const link = screen.getByRole('link', { name: 'Open report' })
    expect(link.getAttribute('href')).toBe('/reports/1')
    expect(link.hasAttribute('data-router')).toBe(true)
    await user.click(link)
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('shows its label in a tooltip while it has the keyboard’s focus', async () => {
    const user = userEvent.setup()
    render(<IconButtonLink label="Open report" icon={<Glyph />} href="/reports/1" />)
    await user.tab()
    expect(await screen.findByText('Open report')).toBeTruthy()
  })

  test('says the shortcut that goes where it goes', () => {
    render(<IconButtonLink label="Open report" icon={<Glyph />} href="/reports/1" keys={['alt', 'O']} />)
    expect(screen.getByRole('link', { name: 'Open report' }).getAttribute('aria-keyshortcuts')).toBe('Alt+O')
  })
})

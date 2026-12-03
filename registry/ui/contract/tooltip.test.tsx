import { act, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { advance, clockedUser, fakeClock } from '../../../testing/clock'
import { gone } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'

// A tooltip waits for the pointer to rest before it opens, and may linger after it leaves, each
// style for as long as it says. The clock is the test's, so a rest is a step of it, not a wait.
fakeClock()

/** Longer than any style's rest before it opens and linger before it goes. */
const rest = () => advance(1000)

describe.each(EACH_STYLE)('a Tooltip drawn by %s', (_, ui) => {
  const { Tooltip, Button } = ui
  test('shows what it says once the pointer has rested on what it describes, and goes when it leaves', async () => {
    const user = clockedUser()
    render(
      <Tooltip content="Make the selection bold">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Bold' })
    await user.hover(trigger)
    expect(screen.queryByText('Make the selection bold')).toBeNull()
    await rest()
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
    await user.unhover(trigger)
    await rest()
    expect(screen.queryByText('Make the selection bold')).toBeNull()
  })

  test('shows at once on the keyboard’s focus, and goes on Escape', async () => {
    const user = clockedUser()
    render(
      <Tooltip content="Make the selection bold">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bold' }))
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
    await user.keyboard('{Escape}')
    await rest()
    expect(screen.queryByText('Make the selection bold')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bold' }))
  })

  test('shows as the arrow keys bring the focus to what it describes, within a group', async () => {
    const user = clockedUser()
    const { Toolbar, ToolbarButton } = ui
    render(
      <Toolbar aria-label="Text">
        <ToolbarButton label="Bold" icon={<svg />} />
        <ToolbarButton label="Italic" icon={<svg />} />
      </Toolbar>,
    )
    await user.tab()
    expect(screen.getByText('Bold')).toBeTruthy()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Italic' }))
    expect(await screen.findByText('Italic')).toBeTruthy()
  })

  test('does not show on a focus a script gives, until the pointer rests there', async () => {
    const user = clockedUser()
    render(
      <Tooltip content="Make the selection bold">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Bold' })
    act(() => trigger.focus())
    await rest()
    expect(document.activeElement).toBe(trigger)
    expect(screen.queryByText('Make the selection bold')).toBeNull()
    await user.hover(trigger)
    await rest()
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
  })

  test('does not show on the focus a menu gives back as it closes, and shows once the keys move away and back', async () => {
    const user = clockedUser()
    const { Menu, MenuItem, IconButton } = ui
    render(
      <>
        <Menu trigger={<IconButton label="More actions" icon={<svg />} />}>
          <MenuItem>Export</MenuItem>
        </Menu>
        <Button>After</Button>
      </>,
    )
    const trigger = screen.getByRole('button', { name: 'More actions' })
    await user.tab()
    expect(screen.getByText('More actions')).toBeTruthy()
    await user.keyboard('{Enter}')
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    await gone('menu')
    await rest()
    expect(document.activeElement).toBe(trigger)
    expect(screen.queryByText('More actions')).toBeNull()
    await user.tab()
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(trigger)
    expect(screen.getByText('More actions')).toBeTruthy()
  })

  test('does not show on the focus a confirm gives back as it is cancelled', async () => {
    const user = clockedUser()
    const { ConfirmButton } = ui
    render(
      <Tooltip content="Removes it for everyone">
        <ConfirmButton label="Delete" confirmLabel="Delete" onConfirm={() => {}} />
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Delete' })
    await user.tab()
    expect(screen.getByText('Removes it for everyone')).toBeTruthy()
    await user.keyboard('{Enter}')
    await screen.findByRole('alertdialog')
    await user.keyboard('{Escape}')
    await gone('alertdialog')
    await rest()
    expect(document.activeElement).toBe(trigger)
    expect(screen.queryByText('Removes it for everyone')).toBeNull()
  })

  test('leaves what it describes its own role and name while it shows', async () => {
    const user = clockedUser()
    render(
      <Tooltip content="Make the selection bold" side="bottom">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    await user.hover(screen.getByRole('button', { name: 'Bold' }))
    await rest()
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
    const trigger = screen.getByRole('button', { name: 'Bold' })
    expect(trigger.getAttribute('type')).toBe('button')
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)
  })

  // A child that left out the props or the ref Base UI hands it would not open on a rest.
  test("opens from the style's own Button, which still acts and does not submit", async () => {
    const user = clockedUser()
    const onClick = vi.fn()
    render(
      <Tooltip content="Save the draft" side="right">
        <Button onClick={onClick}>Save</Button>
      </Tooltip>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    await user.hover(button)
    await rest()
    expect(screen.getByText('Save the draft')).toBeTruthy()
    expect(button.getAttribute('type')).toBe('button')
    await user.click(button)
    expect(onClick).toHaveBeenCalledOnce()
    await rest()
    expect(screen.queryByText('Save the draft')).toBeNull()
  })

  test("opens from the style's own Button on the keyboard's focus too", async () => {
    const user = clockedUser()
    render(
      <Tooltip content="Save the draft" side="left">
        <Button>Save</Button>
      </Tooltip>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Save the draft')).toBeTruthy()
  })

  test('leaves a link a link', async () => {
    const user = clockedUser()
    render(
      <Tooltip content="Every report this month">
        <a href="/reports">Reports</a>
      </Tooltip>,
    )
    const link = screen.getByRole('link', { name: 'Reports' })
    expect(link.getAttribute('href')).toBe('/reports')
    await user.hover(link)
    await rest()
    expect(screen.getByText('Every report this month')).toBeTruthy()
  })

  test('says the shortcut that does what the element does, as the element’s own', () => {
    render(
      <Tooltip content="Bold" keys={['mod', 'B']}>
        <button type="button">B</button>
      </Tooltip>,
    )
    expect(screen.getByRole('button', { name: 'B' }).getAttribute('aria-keyshortcuts')).toBe('Meta+B Control+B')
  })
})

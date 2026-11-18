import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

// A tooltip waits for the pointer to rest before it opens, and may linger after it leaves, each
// style for as long as it says. The clock is the test's, so a rest is a step of it, not a wait.

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

/** Longer than any style's rest before it opens and linger before it goes. */
const rest = () => act(() => vi.advanceTimersByTime(1000))

describe.each(EACH_STYLE)('a Tooltip drawn by %s', (_, { Tooltip, Button }) => {
  test('shows what it says once the pointer has rested on what it describes, and goes when it leaves', async () => {
    const pointer = user()
    render(
      <Tooltip content="Make the selection bold">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Bold' })
    await pointer.hover(trigger)
    expect(screen.queryByText('Make the selection bold')).toBeNull()
    await rest()
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
    await pointer.unhover(trigger)
    await rest()
    expect(screen.queryByText('Make the selection bold')).toBeNull()
  })

  test('shows at once on the keyboard’s focus, and goes on Escape', async () => {
    const keyboard = user()
    render(
      <Tooltip content="Make the selection bold">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    await keyboard.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bold' }))
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
    await keyboard.keyboard('{Escape}')
    await rest()
    expect(screen.queryByText('Make the selection bold')).toBeNull()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bold' }))
  })

  test('leaves what it describes its own role and name while it shows', async () => {
    const pointer = user()
    render(
      <Tooltip content="Make the selection bold" side="bottom">
        <button type="button" aria-label="Bold">
          B
        </button>
      </Tooltip>,
    )
    await pointer.hover(screen.getByRole('button', { name: 'Bold' }))
    await rest()
    expect(screen.getByText('Make the selection bold')).toBeTruthy()
    const trigger = screen.getByRole('button', { name: 'Bold' })
    expect(trigger.getAttribute('type')).toBe('button')
    expect(trigger.hasAttribute('aria-describedby')).toBe(false)
  })

  // A child that left out the props or the ref Base UI hands it would not open on a rest.
  test("opens from the style's own Button, which still acts and does not submit", async () => {
    const pointer = user()
    const onClick = vi.fn()
    render(
      <Tooltip content="Save the draft" side="right">
        <Button onClick={onClick}>Save</Button>
      </Tooltip>,
    )
    const button = screen.getByRole('button', { name: 'Save' })
    await pointer.hover(button)
    await rest()
    expect(screen.getByText('Save the draft')).toBeTruthy()
    expect(button.getAttribute('type')).toBe('button')
    await pointer.click(button)
    expect(onClick).toHaveBeenCalledOnce()
    await rest()
    expect(screen.queryByText('Save the draft')).toBeNull()
  })

  test("opens from the style's own Button on the keyboard's focus too", async () => {
    const keyboard = user()
    render(
      <Tooltip content="Save the draft" side="left">
        <Button>Save</Button>
      </Tooltip>,
    )
    await keyboard.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Save the draft')).toBeTruthy()
  })

  test('leaves a link a link', async () => {
    const pointer = user()
    render(
      <Tooltip content="Every report this month">
        <a href="/reports">Reports</a>
      </Tooltip>,
    )
    const link = screen.getByRole('link', { name: 'Reports' })
    expect(link.getAttribute('href')).toBe('/reports')
    await pointer.hover(link)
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

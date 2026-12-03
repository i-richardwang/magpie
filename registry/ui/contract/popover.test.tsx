import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { gone } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'

// Base UI moves focus into a popover, and back to its trigger, a frame after it opens or
// closes; and a popover leaves as its style animates it away, gone from the document only
// once that has finished.
const focused = (element: Element) => waitFor(() => expect(document.activeElement).toBe(element))

/** A popover the app holds open, closed from inside once a choice is made in it. */
function Days({ ui: { Popover, Button } }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover aria-label="Span of days" open={open} onOpenChange={setOpen} trigger={<Button>Days</Button>}>
      <button type="button" onClick={() => setOpen(false)}>
        Last 30 days
      </button>
    </Popover>
  )
}

describe.each(EACH_STYLE)('a Popover drawn by %s', (_, ui) => {
  const { Popover, Button } = ui

  test('opens on a press as a dialog named for what it holds, with focus in it', async () => {
    const user = userEvent.setup()
    render(
      <Popover
        aria-label="Span of days"
        trigger={
          <button type="button" aria-label="Days">
            7
          </button>
        }
      >
        <button type="button">Last 30 days</button>
      </Popover>,
    )
    const trigger = screen.getByRole('button', { name: 'Days' })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Span of days' })
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    await focused(within(dialog).getByRole('button', { name: 'Last 30 days' }))
  })

  test('holds what can be used: a button in it acts', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Popover aria-label="Span of days" trigger={<button type="button">Days</button>}>
        <button type="button" onClick={onClick}>
          Last 30 days
        </button>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Days' }))
    await user.click(screen.getByRole('button', { name: 'Last 30 days' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('closes on Escape, and focus returns to its trigger', async () => {
    const user = userEvent.setup()
    render(
      <Popover aria-label="Span of days" trigger={<button type="button">Days</button>}>
        <button type="button">Last 30 days</button>
      </Popover>,
    )
    const trigger = screen.getByRole('button', { name: 'Days' })
    await user.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Span of days' })).toBeTruthy()
    await user.keyboard('{Escape}')
    await gone('dialog')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    await focused(trigger)
  })

  test('closes on a press outside it, and on its trigger pressed again', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p>Elsewhere</p>
        <Popover aria-label="Span of days" trigger={<button type="button">Days</button>}>
          <button type="button">Last 30 days</button>
        </Popover>
      </>,
    )
    const trigger = screen.getByRole('button', { name: 'Days' })
    await user.click(trigger)
    await user.click(screen.getByText('Elsewhere'))
    await gone('dialog')
    await user.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Span of days' })).toBeTruthy()
    await user.click(trigger)
    await gone('dialog')
    await focused(trigger)
  })

  // A test's document, like Chrome on Android, cannot move focus without scrolling the page to
  // it, so Base UI leaves focus where a press outside put it rather than scroll back to the
  // trigger. Nothing else may take it there either.
  test('leaves focus where a press outside put it, where a browser would scroll to give it back', async () => {
    const user = userEvent.setup()
    render(
      <>
        <p>Elsewhere</p>
        <Popover aria-label="Span of days" trigger={<button type="button">Days</button>}>
          <button type="button">Last 30 days</button>
        </Popover>
        <button type="button">After</button>
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Days' }))
    await user.click(screen.getByText('Elsewhere'))
    await gone('dialog')
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(document.activeElement).toBe(document.body)
  })

  test('opened from the keyboard, takes focus in and gives it back', async () => {
    const user = userEvent.setup()
    render(
      <Popover aria-label="Span of days" trigger={<button type="button">Days</button>}>
        <button type="button">Last 30 days</button>
      </Popover>,
    )
    await user.tab()
    const trigger = screen.getByRole('button', { name: 'Days' })
    expect(document.activeElement).toBe(trigger)
    await user.keyboard('{Enter}')
    await focused(screen.getByRole('button', { name: 'Last 30 days' }))
    await user.keyboard('{Escape}')
    await focused(trigger)
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Popover aria-label="Span of days" open={false} onOpenChange={onOpenChange} trigger={<Button>Days</Button>}>
        <button type="button">Last 30 days</button>
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Days' }))
    expect(onOpenChange.mock.lastCall?.[0]).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('is closed by the app from inside, once a choice is made', async () => {
    const user = userEvent.setup()
    render(<Days ui={ui} />)
    const trigger = screen.getByRole('button', { name: 'Days' })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Last 30 days' }))
    await gone('dialog')
    await focused(trigger)
  })

  // A Button that left out the props or the ref Base UI hands it would neither open the
  // popover nor say that it is open.
  test("opens from the style's own Button, which keeps its name, does not submit, and is marked while open", async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <Popover aria-label="Filters" side="top" align="start" trigger={<Button variant="primary">Filter</Button>}>
          <button type="button">Only mine</button>
        </Popover>
      </form>,
    )
    const button = screen.getByRole('button', { name: 'Filter' })
    expect(button.getAttribute('type')).toBe('button')
    expect(button.hasAttribute('data-popup-open')).toBe(false)
    await user.click(button)
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeTruthy()
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(button.hasAttribute('data-popup-open')).toBe(true)
    expect(button.hasAttribute('data-pressed')).toBe(true)
    expect(onSubmit).not.toHaveBeenCalled()
    await user.keyboard('{Escape}')
    expect(button.hasAttribute('data-popup-open')).toBe(false)
    await focused(button)
  })
})

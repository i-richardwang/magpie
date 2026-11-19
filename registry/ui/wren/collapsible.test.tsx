import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Collapsible } from './collapsible'

afterEach(cleanup)

describe('a wren Collapsible', () => {
  test('opens and closes its section by its button, which says so and names the section it opens', async () => {
    const user = userEvent.setup()
    render(<Collapsible summary="Show details">Runs every hour</Collapsible>)
    const button = screen.getByRole('button', { name: 'Show details' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByText('Runs every hour')).toBeNull()
    await user.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    const panel = document.getElementById(button.getAttribute('aria-controls') ?? '')
    expect(panel?.textContent).toBe('Runs every hour')
    await user.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  test('opens by the keyboard, on Enter and on Space', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Collapsible summary="Show details" onOpenChange={onOpenChange}>
        Runs every hour
      </Collapsible>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Show details' }))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(onOpenChange.mock.calls.map(([open]) => open)).toEqual([true, false])
  })

  test('starts open when told, and follows the caller while it holds whether it is open', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { unmount } = render(
      <Collapsible summary="Runs" defaultOpen>
        Three today
      </Collapsible>,
    )
    expect(screen.getByRole('button', { name: 'Runs' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Three today')).toBeTruthy()
    unmount()
    render(
      <Collapsible summary="Runs" open={false} onOpenChange={onOpenChange}>
        Three today
      </Collapsible>,
    )
    await user.click(screen.getByRole('button', { name: 'Runs' }))
    expect(onOpenChange).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Runs' }).getAttribute('aria-expanded')).toBe('false')
  })

  test('hides its triangle from a screen reader', () => {
    render(<Collapsible summary="Show details">Runs every hour</Collapsible>)
    const svg = screen.getByRole('button').querySelector('svg')
    expect(svg?.getAttribute('aria-hidden')).toBe('true')
  })
})

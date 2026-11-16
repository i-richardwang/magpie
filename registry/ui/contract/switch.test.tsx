import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Switch drawn by %s', (_, { Switch }) => {
  test('is off until turned on, and keeps what it was turned to', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Alerts" onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch', { name: 'Alerts' })
    expect(control.getAttribute('aria-checked')).toBe('false')
    await user.click(control)
    expect(onCheckedChange.mock.lastCall?.[0]).toBe(true)
    expect(control.getAttribute('aria-checked')).toBe('true')
  })

  test('starts as it is told to', () => {
    render(<Switch aria-label="Alerts" defaultChecked />)
    expect(screen.getByRole('switch', { name: 'Alerts' }).getAttribute('aria-checked')).toBe('true')
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Alerts" checked={false} onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch', { name: 'Alerts' })
    await user.click(control)
    expect(onCheckedChange.mock.lastCall?.[0]).toBe(true)
    expect(control.getAttribute('aria-checked')).toBe('false')
  })

  test('is turned by the space bar', async () => {
    const user = userEvent.setup()
    render(<Switch aria-label="Alerts" />)
    const control = screen.getByRole('switch', { name: 'Alerts' })
    await user.tab()
    expect(document.activeElement).toBe(control)
    await user.keyboard(' ')
    expect(control.getAttribute('aria-checked')).toBe('true')
  })

  test('does not turn while disabled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onCheckedChange = vi.fn()
    render(<Switch aria-label="Alerts" disabled onCheckedChange={onCheckedChange} />)
    const control = screen.getByRole('switch', { name: 'Alerts' })
    await user.click(control)
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(control.getAttribute('aria-checked')).toBe('false')
  })
})

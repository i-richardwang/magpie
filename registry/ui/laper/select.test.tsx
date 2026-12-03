import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { Select } from './select'

const TEAMS = [
  { value: 'design', label: 'Design' },
  { value: 'sales', label: 'Sales' },
]

describe('a laper Select', () => {
  test('keeps the focus while its choice is saved, busy, and takes no other choice till then', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const team = (loading: boolean) => (
      <Select aria-label="Team" options={TEAMS} value="design" onValueChange={onValueChange} loading={loading} />
    )
    const { rerender } = render(team(false))
    await user.tab()
    const trigger = screen.getByRole('combobox', { name: 'Team' })
    expect(document.activeElement).toBe(trigger)

    rerender(team(true))
    // Not disabled, which would take the focus from it in a browser.
    expect(trigger.matches(':disabled, [data-disabled]')).toBe(false)
    expect(document.activeElement).toBe(trigger)
    expect(trigger.getAttribute('aria-busy')).toBe('true')
    await user.click(trigger)
    await user.click(await screen.findByRole('option', { name: 'Sales' }))
    expect(onValueChange).not.toHaveBeenCalled()

    rerender(team(false))
    expect(trigger.getAttribute('aria-busy')).toBeNull()
    await user.click(screen.getByRole('option', { name: 'Sales' }))
    expect(onValueChange).toHaveBeenCalledWith('sales')
  })
})

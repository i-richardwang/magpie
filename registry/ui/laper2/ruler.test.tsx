import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { Ruler } from './ruler'

const ruler = (value: number | null, onValueChange: (step: number) => void) => (
  <Ruler
    aria-label="Week"
    steps={52}
    marks={[{ step: 0, label: 'Jan' }]}
    value={value}
    onValueChange={onValueChange}
    valueText={(step) => `Week ${step + 1}`}
  />
)

describe('a laper2 Ruler', () => {
  test('with nothing chosen, is read out as such rather than as its first step', () => {
    render(ruler(null, vi.fn()))
    expect(screen.getByRole('slider', { name: 'Week' }).getAttribute('aria-valuetext')).toBe('None chosen')
  })

  test('with a step chosen, is read out as that step', () => {
    render(ruler(10, vi.fn()))
    expect(screen.getByRole('slider', { name: 'Week' }).getAttribute('aria-valuetext')).toBe('Week 11')
  })

  test.each(['ArrowRight', 'ArrowLeft', 'PageUp'])('with nothing chosen, %s chooses the first step', async (key) => {
    const user = userEvent.setup()
    const chosen = vi.fn()
    render(ruler(null, chosen))
    screen.getByRole('slider', { name: 'Week' }).focus()
    await user.keyboard(`{${key}}`)
    expect(chosen).toHaveBeenLastCalledWith(0)
  })

  test('with a step chosen, the arrow keys step from it', async () => {
    const user = userEvent.setup()
    const chosen = vi.fn()
    render(ruler(10, chosen))
    screen.getByRole('slider', { name: 'Week' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(chosen).toHaveBeenLastCalledWith(11)
  })
})

import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const stateOf = (name: string) => screen.getByRole('radio', { name }).getAttribute('aria-checked')

describe.each(EACH_STYLE)('a RadioGroup drawn by %s', (_, { Field, Radio, RadioGroup }) => {
  test('is a radio group found by its name, each Radio found by the words beside it', () => {
    render(
      <RadioGroup aria-label="Delivery" defaultValue="standard">
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
      </RadioGroup>,
    )
    const group = screen.getByRole('radiogroup', { name: 'Delivery' })
    expect(group.contains(screen.getByRole('radio', { name: 'Express' }))).toBe(true)
    expect(stateOf('Standard')).toBe('true')
    expect(stateOf('Express')).toBe('false')
  })

  test('chooses a Radio pressed on its words, and reports its value', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <RadioGroup aria-label="Delivery" defaultValue="standard" onValueChange={onValueChange}>
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
      </RadioGroup>,
    )
    await user.click(screen.getByText('Express'))
    expect(onValueChange.mock.lastCall?.[0]).toBe('express')
    expect(stateOf('Express')).toBe('true')
    expect(stateOf('Standard')).toBe('false')
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <RadioGroup aria-label="Delivery" value="standard" onValueChange={onValueChange}>
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
      </RadioGroup>,
    )
    await user.click(screen.getByRole('radio', { name: 'Express' }))
    expect(onValueChange.mock.lastCall?.[0]).toBe('express')
    expect(stateOf('Standard')).toBe('true')
  })

  test('is one stop for Tab, and the arrow keys choose the next, passing a disabled one', async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup aria-label="Delivery" defaultValue="standard">
        <Radio value="standard">Standard</Radio>
        <Radio value="express" disabled>
          Express
        </Radio>
        <Radio value="pickup">Pickup</Radio>
      </RadioGroup>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Standard' }))
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Pickup' }))
    expect(stateOf('Pickup')).toBe('true')
    expect(stateOf('Express')).toBe('false')
  })

  test('chooses nothing while disabled', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(
      <RadioGroup aria-label="Delivery" disabled defaultValue="standard" onValueChange={onValueChange}>
        <Radio value="standard">Standard</Radio>
        <Radio value="express">Express</Radio>
      </RadioGroup>,
    )
    await user.click(screen.getByText('Express'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(stateOf('Standard')).toBe('true')
  })

  test('in a Field, is named by its label, and each Radio by its own words', () => {
    render(
      <Field label="Delivery">
        <RadioGroup defaultValue="standard">
          <Radio value="standard">Standard</Radio>
          <Radio value="express">Express</Radio>
        </RadioGroup>
      </Field>,
    )
    expect(screen.getByRole('radiogroup', { name: 'Delivery' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Standard' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Express' })).toBeTruthy()
  })

  test('a Radio alone is a circle named by aria-label', async () => {
    const user = userEvent.setup()
    render(
      <RadioGroup aria-label="Plan">
        <Radio value="basic" aria-label="Basic" />
        <Radio value="team" aria-label="Team" />
      </RadioGroup>,
    )
    await user.click(screen.getByRole('radio', { name: 'Team' }))
    expect(stateOf('Team')).toBe('true')
  })
})

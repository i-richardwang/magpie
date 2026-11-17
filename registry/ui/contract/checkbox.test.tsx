import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../testing/styles'
import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const stateOf = (name: string) => screen.getByRole('checkbox', { name }).getAttribute('aria-checked')

const TOPPINGS = ['olives', 'peppers', 'onions']

/** A group with a box for all of them, as an app holds one: what it reports becomes what it shows. */
function Toppings(props: { styled: Style; initial: string[]; onValueChange?: (value: string[]) => void }) {
  const { Checkbox, CheckboxGroup } = props.styled
  const [value, setValue] = useState(props.initial)
  return (
    <CheckboxGroup
      aria-label="Toppings"
      allValues={TOPPINGS}
      value={value}
      onValueChange={(next) => {
        props.onValueChange?.(next)
        setValue(next)
      }}
    >
      <Checkbox parent>All toppings</Checkbox>
      <Checkbox value="olives">Olives</Checkbox>
      <Checkbox value="peppers">Peppers</Checkbox>
      <Checkbox value="onions">Onions</Checkbox>
    </CheckboxGroup>
  )
}

describe.each(EACH_STYLE)('a Checkbox drawn by %s', (_, styled) => {
  const { Checkbox, CheckboxGroup, Field } = styled

  test('is named by the words beside it, and a press on them ticks it', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Checkbox onCheckedChange={onCheckedChange}>Email me a receipt</Checkbox>)
    expect(stateOf('Email me a receipt')).toBe('false')
    await user.click(screen.getByText('Email me a receipt'))
    expect(onCheckedChange.mock.lastCall?.[0]).toBe(true)
    expect(stateOf('Email me a receipt')).toBe('true')
  })

  test('is a box alone, named by aria-label, and ticked by a press on it', async () => {
    const user = userEvent.setup()
    render(<Checkbox aria-label="Select row" />)
    await user.click(screen.getByRole('checkbox', { name: 'Select row' }))
    expect(stateOf('Select row')).toBe('true')
  })

  test('starts as it is told to', () => {
    render(<Checkbox defaultChecked>Remember me</Checkbox>)
    expect(stateOf('Remember me')).toBe('true')
  })

  test('shows what the app holds, and only asks for a change', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <Checkbox checked={false} onCheckedChange={onCheckedChange}>
        Remember me
      </Checkbox>,
    )
    await user.click(screen.getByRole('checkbox', { name: 'Remember me' }))
    expect(onCheckedChange.mock.lastCall?.[0]).toBe(true)
    expect(stateOf('Remember me')).toBe('false')
  })

  test('is ticked by the space bar', async () => {
    const user = userEvent.setup()
    render(<Checkbox>Remember me</Checkbox>)
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('checkbox', { name: 'Remember me' }))
    await user.keyboard(' ')
    expect(stateOf('Remember me')).toBe('true')
  })

  test('is said to be mixed while indeterminate', () => {
    render(<Checkbox indeterminate>All rows</Checkbox>)
    expect(stateOf('All rows')).toBe('mixed')
  })

  test('does not change while disabled, pressed on the box or on its words', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onCheckedChange = vi.fn()
    render(
      <Checkbox disabled onCheckedChange={onCheckedChange}>
        Remember me
      </Checkbox>,
    )
    await user.click(screen.getByRole('checkbox', { name: 'Remember me' }))
    await user.click(screen.getByText('Remember me'))
    expect(onCheckedChange).not.toHaveBeenCalled()
    expect(stateOf('Remember me')).toBe('false')
  })

  test('alone in a Field, is named by its label', () => {
    render(
      <Field label="Send a weekly digest">
        <Checkbox />
      </Field>,
    )
    expect(screen.getByRole('checkbox', { name: 'Send a weekly digest' })).toBeTruthy()
  })

  test('in a group, reports the values of every box ticked', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <CheckboxGroup aria-label="Scopes" defaultValue={['read']} onValueChange={onValueChange}>
        <Checkbox value="read">Read</Checkbox>
        <Checkbox value="write">Write</Checkbox>
      </CheckboxGroup>,
    )
    expect(screen.getByRole('group', { name: 'Scopes' })).toBeTruthy()
    expect(stateOf('Read')).toBe('true')
    await user.click(screen.getByText('Write'))
    expect(onValueChange.mock.lastCall?.[0]).toEqual(['read', 'write'])
  })

  test('in a Field, a group is named by its label, and each box by its own words', () => {
    render(
      <Field label="Scopes">
        <CheckboxGroup defaultValue={[]}>
          <Checkbox value="read">Read</Checkbox>
          <Checkbox value="write">Write</Checkbox>
        </CheckboxGroup>
      </Field>,
    )
    expect(screen.getByRole('group', { name: 'Scopes' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { name: 'Read' })).toBeTruthy()
    expect(screen.getByRole('checkbox', { name: 'Write' })).toBeTruthy()
  })

  test('a disabled group ticks nothing', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(
      <CheckboxGroup aria-label="Scopes" disabled defaultValue={[]} onValueChange={onValueChange}>
        <Checkbox value="read">Read</Checkbox>
      </CheckboxGroup>,
    )
    await user.click(screen.getByText('Read'))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(stateOf('Read')).toBe('false')
  })

  test('a parent box is mixed while some are ticked, and ticks them all', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Toppings styled={styled} initial={['olives']} onValueChange={onValueChange} />)
    expect(stateOf('All toppings')).toBe('mixed')
    await user.click(screen.getByRole('checkbox', { name: 'All toppings' }))
    expect(onValueChange.mock.lastCall?.[0]).toEqual(TOPPINGS)
    expect(stateOf('All toppings')).toBe('true')
    for (const name of ['Olives', 'Peppers', 'Onions']) expect(stateOf(name)).toBe('true')
  })
})

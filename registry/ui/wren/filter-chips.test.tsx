import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { FilterButton, FilterChip, FilterChips, FilterChipTrigger, FilterToggle } from './filter-chips'

afterEach(cleanup)

describe('wren’s FilterChips', () => {
  test('are a group named as told, ending in a button that takes every filter off when given one', async () => {
    const user = userEvent.setup()
    const onClear = vi.fn()
    const { unmount } = render(
      <FilterChips label="Filters" onClear={onClear}>
        <FilterButton>City</FilterButton>
      </FilterChips>,
    )
    expect(screen.getByRole('group', { name: 'Filters' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Clear all' }))
    expect(onClear).toHaveBeenCalledOnce()
    unmount()
    render(
      <FilterChips label="Filters">
        <FilterButton>City</FilterButton>
      </FilterChips>,
    )
    expect(screen.queryByRole('button', { name: 'Clear all' })).toBeNull()
  })

  test('name a filter by what is chosen, and light it while anything is', () => {
    render(
      <FilterChips label="Filters">
        <FilterButton>Level</FilterButton>
        <FilterButton value="Lisbon">City</FilterButton>
        <FilterButton value="Lisbon" count={3}>
          Team
        </FilterButton>
        <FilterButton count={0}>Role</FilterButton>
      </FilterChips>,
    )
    expect(screen.getByRole('button', { name: 'Level' }).hasAttribute('data-active')).toBe(false)
    expect(screen.getByRole('button', { name: 'City: Lisbon' }).hasAttribute('data-active')).toBe(true)
    expect(screen.getByRole('button', { name: 'Team: 3 chosen' }).hasAttribute('data-active')).toBe(true)
    expect(screen.getByRole('button', { name: 'Role' }).hasAttribute('data-active')).toBe(false)
  })

  test('pass a filter’s press on, so a menu it opens hears it', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <FilterChips label="Filters">
        <FilterButton onClick={onClick}>City</FilterButton>
      </FilterChips>,
    )
    await user.click(screen.getByRole('button', { name: 'City' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('turn a toggle on and off, by the keyboard too, saying whether it is pressed', async () => {
    const user = userEvent.setup()
    const onPressedChange = vi.fn()
    render(
      <FilterChips label="Filters">
        <FilterToggle onPressedChange={onPressedChange}>Open to offers</FilterToggle>
      </FilterChips>,
    )
    const toggle = screen.getByRole('button', { name: 'Open to offers' })
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
    await user.click(toggle)
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    expect(onPressedChange.mock.calls[0]?.[0]).toBe(true)
    await user.keyboard(' ')
    expect(toggle.getAttribute('aria-pressed')).toBe('false')
  })

  test('take a condition away by its cross, named for it', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(
      <FilterChips label="Conditions">
        <FilterChip label="Works remotely" onRemove={onRemove}>
          <FilterChipTrigger note="Preferred">Works remotely</FilterChipTrigger>
        </FilterChip>
        <FilterChip label="Five years in design">
          <FilterChipTrigger>Five years in design</FilterChipTrigger>
        </FilterChip>
      </FilterChips>,
    )
    expect(screen.getByRole('button', { name: /^Works remotely ?Preferred$/ })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Remove Works remotely' }))
    expect(onRemove).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Remove Five years in design' })).toBeNull()
  })

  test('say that a condition kept but not applied is off', () => {
    render(
      <FilterChips label="Conditions">
        <FilterChip label="Speaks German" off>
          <FilterChipTrigger>Speaks German</FilterChipTrigger>
        </FilterChip>
        <FilterChip label="Works remotely">
          <FilterChipTrigger>Works remotely</FilterChipTrigger>
        </FilterChip>
      </FilterChips>,
    )
    expect(screen.getByRole('button', { name: /^Speaks German ?, off$/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Works remotely' })).toBeTruthy()
  })
})

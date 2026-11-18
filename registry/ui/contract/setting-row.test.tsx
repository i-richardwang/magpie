import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

/** What assistive technology reads after a control's name: the text of what describes it, in order. */
const descriptionOf = (element: HTMLElement) =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')

describe.each(EACH_STYLE)('a SettingRow drawn by %s', (_, { SettingRow, FieldGroup, Input, Switch, Select }) => {
  test('names its control by its label, and describes it by its hint', () => {
    render(
      <SettingRow label="Display name" hint="Shown on every report">
        <Input />
      </SettingRow>,
    )
    const input = screen.getByRole('textbox', { name: 'Display name' })
    expect(descriptionOf(input)).toBe('Shown on every report')
  })

  test('only focuses a switch when its label is pressed, and does not flip it', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(
      <SettingRow label="Show numbers" inline>
        <Switch onCheckedChange={onCheckedChange} />
      </SettingRow>,
    )
    await user.click(screen.getByText('Show numbers'))
    expect(document.activeElement).toBe(screen.getByRole('switch', { name: 'Show numbers' }))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  test('names a select beside it, at any width', () => {
    render(
      <SettingRow label="Language" width="select">
        <Select
          value="en"
          onValueChange={() => {}}
          options={[
            { value: 'en', label: 'English' },
            { value: 'fr', label: 'Français' },
          ]}
        />
      </SettingRow>,
    )
    expect(screen.getByRole('combobox', { name: 'Language' })).toBeTruthy()
  })

  test('says its own words under a required control left empty, once it is left', async () => {
    const user = userEvent.setup()
    render(
      <SettingRow label="Display name" missing="A display name is needed">
        <Input required defaultValue="North" />
      </SettingRow>,
    )
    const input = screen.getByRole('textbox', { name: 'Display name' })
    await user.clear(input)
    expect(screen.queryByText('A display name is needed')).toBeNull()
    await user.tab()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(descriptionOf(input)).toContain('A display name is needed')
    await user.type(input, 'South')
    expect(screen.queryByText('A display name is needed')).toBeNull()
  })

  test('marks its control invalid while the caller gives an error, and says it', () => {
    render(
      <SettingRow label="Display name" error="That name is taken" missing="A display name is needed">
        <Input required defaultValue="North" />
      </SettingRow>,
    )
    const input = screen.getByRole('textbox', { name: 'Display name' })
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(descriptionOf(input)).toContain('That name is taken')
  })

  test('shows what it is where it has no control', () => {
    render(
      <SettingRow label="Added" inline>
        <span>12 March</span>
      </SettingRow>,
    )
    expect(screen.getByText('Added')).toBeTruthy()
    expect(screen.getByText('12 March')).toBeTruthy()
  })

  test('is turned off with the rest of its FieldGroup', () => {
    render(
      <FieldGroup disabled>
        <SettingRow label="Display name">
          <Input defaultValue="North" />
        </SettingRow>
        <SettingRow label="Show numbers" inline>
          <Switch />
        </SettingRow>
      </FieldGroup>,
    )
    expect(screen.getByRole('textbox', { name: 'Display name' })).toHaveProperty('disabled', true)
    expect(screen.getByRole('switch', { name: 'Show numbers' }).hasAttribute('data-disabled')).toBe(true)
  })

  test('is a group of its own, and on, in a FieldGroup that is not turned off', () => {
    render(
      <FieldGroup>
        <SettingRow label="Display name">
          <Input defaultValue="North" />
        </SettingRow>
      </FieldGroup>,
    )
    expect(screen.getByRole('group')).toBeTruthy()
    expect(screen.getByRole('textbox', { name: 'Display name' })).toHaveProperty('disabled', false)
  })
})

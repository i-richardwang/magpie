import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../styles'
import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

type Format = 'bold' | 'italic' | 'underline'

/** Three toggles whose value is held here, `changed` hearing each change. */
function Formats(props: {
  ui: Style
  multiple?: boolean
  start?: Format[]
  changed?: (value: Format[]) => void
  disabled?: boolean
}) {
  const { ui, multiple, start = [], changed, disabled } = props
  const [value, setValue] = useState<Format[]>(start)
  return (
    <ui.ToggleGroup<Format>
      aria-label="Text style"
      value={value}
      onValueChange={(next) => {
        changed?.(next)
        setValue(next)
      }}
      multiple={multiple}
      disabled={disabled}
    >
      <ui.Toggle<Format> value="bold" label="Bold" />
      <ui.Toggle<Format> value="italic" label="Italic" disabled />
      <ui.Toggle<Format> value="underline" label="Underline" />
    </ui.ToggleGroup>
  )
}

const toggle = (name: string) => screen.getByRole('button', { name })
const pressed = (name: string) => toggle(name).getAttribute('aria-pressed')

describe.each(EACH_STYLE)('a ToggleGroup drawn by %s', (_, ui) => {
  test('is a group named by its label, each toggle a button that says whether it is pressed', () => {
    render(<Formats ui={ui} start={['bold']} />)
    expect(screen.getByRole('group', { name: 'Text style' })).toBeTruthy()
    expect(pressed('Bold')).toBe('true')
    expect(pressed('Underline')).toBe('false')
  })

  test('keeps at most one on, and lets the one on be turned off', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    render(<Formats ui={ui} start={['bold']} changed={changed} />)
    await user.click(toggle('Underline'))
    expect(changed).toHaveBeenLastCalledWith(['underline'])
    expect(pressed('Bold')).toBe('false')
    await user.click(toggle('Underline'))
    expect(changed).toHaveBeenLastCalledWith([])
    expect(pressed('Underline')).toBe('false')
  })

  test('turns each on and off on its own where several may be on', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    render(<Formats ui={ui} multiple start={['bold']} changed={changed} />)
    await user.click(toggle('Underline'))
    expect(changed).toHaveBeenLastCalledWith(['bold', 'underline'])
    expect(pressed('Bold')).toBe('true')
    await user.click(toggle('Bold'))
    expect(changed).toHaveBeenLastCalledWith(['underline'])
  })

  test('is one stop for Tab; the arrows move between toggles, passing a disabled one, and press none', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    render(
      <>
        <Formats ui={ui} changed={changed} />
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(document.activeElement).toBe(toggle('Bold'))
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(toggle('Underline'))
    expect(changed).not.toHaveBeenCalled()
    await user.keyboard(' ')
    expect(changed).toHaveBeenLastCalledWith(['underline'])
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test('takes no press on a disabled toggle, nor on any where the group is disabled', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    render(<Formats ui={ui} changed={changed} />)
    await user.click(toggle('Italic'))
    expect(changed).not.toHaveBeenCalled()
    cleanup()

    render(<Formats ui={ui} changed={changed} disabled />)
    await user.click(toggle('Bold'))
    expect(changed).not.toHaveBeenCalled()
  })
})

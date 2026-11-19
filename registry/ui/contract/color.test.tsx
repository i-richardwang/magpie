import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../styles'
import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const PALETTE = ['red', 'gold', 'green', 'teal', 'blue'].map((name) => ({ value: name, label: name, color: name }))

describe.each(EACH_STYLE)('a Swatch drawn by %s', (_, { Swatch }) => {
  test('is drawn only: nothing in it is read', () => {
    const { container } = render(
      <p>
        <Swatch color="teal" size="md" /> North
      </p>,
    )
    expect(container.textContent).toBe(' North')
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })
})

/** A style's ColorPicker as an app holds one: what it reports becomes what it shows. */
function Held({
  ColorPicker,
  onValueChange,
}: {
  ColorPicker: Style['ColorPicker']
  onValueChange?: (value: string) => void
}) {
  const [chosen, setChosen] = useState('red')
  return (
    <ColorPicker
      aria-label="Colour"
      options={PALETTE}
      value={chosen}
      onValueChange={(value) => {
        setChosen(value)
        onValueChange?.(value)
      }}
    />
  )
}

describe.each(EACH_STYLE)('a ColorPicker drawn by %s', (_, { ColorPicker }) => {
  const radio = (name: string) => screen.getByRole('radio', { name })

  /** Brings the colours into view, where a style keeps them behind a button naming the one chosen. */
  async function reveal(user: ReturnType<typeof userEvent.setup>) {
    if (screen.queryByRole('radiogroup', { name: 'Colour' })) return
    await user.click(screen.getByRole('button', { name: /^Colour/ }))
    await screen.findByRole('radiogroup', { name: 'Colour' })
  }

  test('is a radio group named for what the colour is of, each colour a radio named by its label', async () => {
    const user = userEvent.setup()
    render(<Held ColorPicker={ColorPicker} />)
    await reveal(user)
    expect(screen.getAllByRole('radio').map((each) => each.getAttribute('aria-label'))).toEqual(
      PALETTE.map((each) => each.label),
    )
    expect(radio('red').getAttribute('aria-checked')).toBe('true')
    expect(PALETTE.filter((each) => radio(each.label).getAttribute('aria-checked') === 'true')).toHaveLength(1)
  })

  test('chooses the colour pressed', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Held ColorPicker={ColorPicker} onValueChange={onValueChange} />)
    await reveal(user)
    await user.click(radio('teal'))
    expect(onValueChange).toHaveBeenCalledWith('teal')
    await waitFor(() => expect(screen.queryByRole('radio', { name: 'red', checked: true })).toBeNull())
    await reveal(user)
    expect(radio('teal').getAttribute('aria-checked')).toBe('true')
  })

  test('chooses the next colour as an arrow key moves to it', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Held ColorPicker={ColorPicker} onValueChange={onValueChange} />)
    await reveal(user)
    radio('red').focus()
    await user.keyboard('{ArrowRight}')
    expect(onValueChange).toHaveBeenLastCalledWith('gold')
    expect(radio('gold').getAttribute('aria-checked')).toBe('true')
    expect(document.activeElement).toBe(radio('gold'))
  })
})

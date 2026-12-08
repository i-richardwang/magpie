import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { IconButton } from './icon-button'

describe('a wren IconButton', () => {
  test('is lit while it is a toggle that is on, and said to be pressed only as a toggle', () => {
    const { rerender } = render(<IconButton label="Compare" icon={<svg />} pressed />)
    const button = screen.getByRole('button', { name: 'Compare', pressed: true })
    expect(button.classList.contains('wren-icon-button-lit')).toBe(true)
    rerender(<IconButton label="Compare" icon={<svg />} pressed={false} />)
    expect(button.classList.contains('wren-icon-button-lit')).toBe(false)
    rerender(<IconButton label="Compare" icon={<svg />} lit />)
    expect(button.classList.contains('wren-icon-button-lit')).toBe(true)
    expect(button.hasAttribute('aria-pressed')).toBe(false)
  })
})

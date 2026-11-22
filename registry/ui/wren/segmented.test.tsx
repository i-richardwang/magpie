import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { Segmented } from './segmented'

const OPTIONS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]
const ignore = () => {}

describe('a wren Segmented', () => {
  test('leaves its options the height of its size after the thumb is placed, as the size changes', () => {
    const { rerender } = render(<Segmented aria-label="Range" value="day" onValueChange={ignore} options={OPTIONS} />)
    const track = screen.getByRole('radiogroup', { name: 'Range' })
    expect(track.hasAttribute('data-measured')).toBe(true)
    rerender(<Segmented aria-label="Range" value="day" onValueChange={ignore} options={OPTIONS} size="sm" />)
    expect(track.classList.contains('wren-segmented-sm')).toBe(true)
    expect(track.classList.contains('wren-segmented-md')).toBe(false)
    expect(track.style.getPropertyValue('--wren-segmented-thumb-height')).not.toBe('')
    expect(track.style.getPropertyValue('--wren-segmented-height')).toBe('')
  })
})

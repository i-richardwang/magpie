import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { Segmented } from './segmented'

const OPTIONS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]
const ignore = () => {}

describe('a laper2 Segmented', () => {
  test('leaves its options the height of its size after the thumb is placed, as the size changes', () => {
    const { rerender } = render(<Segmented aria-label="Range" value="day" onValueChange={ignore} options={OPTIONS} />)
    const row = screen.getByRole('radiogroup', { name: 'Range' })
    const track = row.parentElement
    expect(row.hasAttribute('data-measured')).toBe(true)
    rerender(<Segmented aria-label="Range" value="day" onValueChange={ignore} options={OPTIONS} size="md" />)
    expect(track?.classList.contains('laper2-track-md')).toBe(true)
    expect(track?.classList.contains('laper2-track-sm')).toBe(false)
    expect(row.style.getPropertyValue('--laper2-track-thumb-height')).not.toBe('')
    expect(row.style.getPropertyValue('--laper2-track-item-height')).toBe('')
  })
})

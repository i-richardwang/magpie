import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { Segmented } from './segmented'

const OPTIONS = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
]
const ignore = () => {}

describe('a cromma Segmented', () => {
  test('keeps its thumb placed as its size changes', () => {
    const { rerender } = render(<Segmented aria-label="Range" value="day" onValueChange={ignore} options={OPTIONS} />)
    const row = screen.getByRole('radiogroup', { name: 'Range' })
    const track = row.parentElement
    expect(track?.classList.contains('cromma-track-md')).toBe(true)
    expect(row.hasAttribute('data-measured')).toBe(true)
    rerender(<Segmented aria-label="Range" value="day" onValueChange={ignore} options={OPTIONS} size="sm" />)
    expect(track?.classList.contains('cromma-track-sm')).toBe(true)
    expect(track?.classList.contains('cromma-track-md')).toBe(false)
    expect(row.style.getPropertyValue('--cromma-track-thumb-height')).not.toBe('')
  })
})

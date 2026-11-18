import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Progress drawn by %s', (_, { Progress }) => {
  test('is a progress bar, named for what is under way, with how much is done', () => {
    render(<Progress aria-label="Uploading report.pdf" value={30} />)
    const bar = screen.getByRole('progressbar', { name: 'Uploading report.pdf' })
    expect(bar.getAttribute('aria-valuenow')).toBe('30')
    expect(bar.getAttribute('aria-valuemin')).toBe('0')
    expect(bar.getAttribute('aria-valuemax')).toBe('100')
  })

  test('counts toward the end it is given', () => {
    render(<Progress aria-label="Rows imported" value={12} max={50} size="sm" />)
    const bar = screen.getByRole('progressbar', { name: 'Rows imported' })
    expect(bar.getAttribute('aria-valuenow')).toBe('12')
    expect(bar.getAttribute('aria-valuemax')).toBe('50')
  })
})

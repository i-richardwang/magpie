import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Meter drawn by %s', (_, { Meter }) => {
  test('is a meter, named for what it measures, with its value in its range', () => {
    render(<Meter aria-label="Storage used" value={42} />)
    const meter = screen.getByRole('meter', { name: 'Storage used' })
    expect(meter.getAttribute('aria-valuenow')).toBe('42')
    expect(meter.getAttribute('aria-valuemin')).toBe('0')
    expect(meter.getAttribute('aria-valuemax')).toBe('100')
  })

  test('measures within the range it is given', () => {
    render(<Meter aria-label="Seats taken" value={7} min={0} max={20} size="sm" tone="warning" />)
    const meter = screen.getByRole('meter', { name: 'Seats taken' })
    expect(meter.getAttribute('aria-valuenow')).toBe('7')
    expect(meter.getAttribute('aria-valuemax')).toBe('20')
  })

  test('says its value as the caller writes it', () => {
    render(<Meter aria-label="Storage used" value={3} max={10} getAriaValueText={(_, value) => `${value} of 10 GB`} />)
    expect(screen.getByRole('meter', { name: 'Storage used' }).getAttribute('aria-valuetext')).toBe('3 of 10 GB')
  })
})

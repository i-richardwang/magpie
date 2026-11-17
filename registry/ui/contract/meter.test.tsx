import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { usageTone } from './meter'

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

  test('is in a tone only when given one, however full it is', () => {
    /** How the meter is drawn: the classes of every element it renders. */
    const drawn = (meter: React.ReactNode) => {
      const { container } = render(meter)
      const classes = [...container.querySelectorAll('*')].map((element) => element.getAttribute('class'))
      cleanup()
      return classes
    }
    const plain = drawn(<Meter aria-label="Storage used" value={10} />)
    for (const value of [80, 96, 100]) {
      expect(drawn(<Meter aria-label="Storage used" value={value} />)).toEqual(plain)
    }
    expect(drawn(<Meter aria-label="Storage used" value={10} tone="danger" />)).not.toEqual(plain)
  })

  test('says its value as the caller writes it', () => {
    render(<Meter aria-label="Storage used" value={3} max={10} getAriaValueText={(_, value) => `${value} of 10 GB`} />)
    expect(screen.getByRole('meter', { name: 'Storage used' }).getAttribute('aria-valuetext')).toBe('3 of 10 GB')
  })
})

test('a usage meter’s tone warns from 80% of its range, and stands at the limit from 95%', () => {
  expect([0, 79, 80, 94, 95, 100].map((value) => usageTone(value))).toEqual([
    'success',
    'success',
    'warning',
    'warning',
    'danger',
    'danger',
  ])
  expect(usageTone(16, 20)).toBe('warning')
  expect(usageTone(19, 20)).toBe('danger')
  expect(usageTone(6, 10, 1)).toBe('success')
  expect(usageTone(0, 0)).toBe('success')
})

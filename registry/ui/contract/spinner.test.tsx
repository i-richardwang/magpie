import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Spinner drawn by %s', (_, { Spinner }) => {
  test('unnamed, is hidden from assistive technology, leaving where it sits to say so', () => {
    render(
      <section aria-label="Results" aria-busy="true">
        <Spinner />
      </section>,
    )
    const region = screen.getByRole('region', { name: 'Results' })
    expect(region.firstElementChild?.closest('[aria-hidden="true"]')).toBeTruthy()
    expect(screen.queryByRole('progressbar')).toBeNull()
  })

  test('named, is said as work of no known length under way', () => {
    render(<Spinner aria-label="Loading results" size="lg" />)
    const spinner = screen.getByRole('progressbar', { name: 'Loading results' })
    expect(spinner.hasAttribute('aria-valuenow')).toBe(false)
    expect(spinner.getAttribute('aria-valuetext')).toBe('in progress')
  })
})

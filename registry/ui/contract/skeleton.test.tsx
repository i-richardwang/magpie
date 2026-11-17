import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Skeleton drawn by %s', (_, { Skeleton }) => {
  test('is hidden from assistive technology, leaving the region it fills to say it is loading', () => {
    render(
      <section aria-label="Results" aria-busy="true">
        <Skeleton className="h-4 w-24" />
      </section>,
    )
    const region = screen.getByRole('region', { name: 'Results' })
    const placeholder = region.firstElementChild
    expect(placeholder?.closest('[aria-hidden="true"]')).toBeTruthy()
    expect(region.textContent).toBe('')
  })

  test('takes the size and the place it is given', () => {
    const { container } = render(<Skeleton className="h-4 w-24" />)
    const placeholder = container.firstElementChild
    expect(placeholder?.classList.contains('h-4')).toBe(true)
    expect(placeholder?.classList.contains('w-24')).toBe(true)
  })
})

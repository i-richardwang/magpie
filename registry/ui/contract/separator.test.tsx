import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Separator drawn by %s', (_, { Separator }) => {
  test('is a separator, running across unless told otherwise', () => {
    render(
      <>
        <Separator />
        <Separator orientation="vertical" dashed />
      </>,
    )
    const [across, upright] = screen.getAllByRole('separator')
    expect(across?.getAttribute('aria-orientation')).not.toBe('vertical')
    expect(upright?.getAttribute('aria-orientation')).toBe('vertical')
  })

  test('with words in it, says them as words, and the lines either side say nothing', () => {
    const { container } = render(<Separator>or</Separator>)
    expect(screen.queryByRole('separator')).toBeNull()
    expect(container.textContent).toBe('or')
    expect(screen.getByText('or')).toBeTruthy()
  })
})

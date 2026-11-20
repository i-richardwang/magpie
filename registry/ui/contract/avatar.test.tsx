import { render } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('an Avatar drawn by %s', (_, { Avatar }) => {
  test('draws the same for the same name, and something else for another', () => {
    const drawn = (name: string) => {
      const { container, unmount } = render(<Avatar name={name} />)
      const html = container.innerHTML
      unmount()
      return html
    }
    expect(drawn('Ada Lin')).toBe(drawn('Ada Lin'))
    expect(drawn('Ada Lin')).not.toBe(drawn('Sam Reyes'))
  })

  test('is hidden from assistive technology, beside the name written out', () => {
    const { container } = render(<Avatar name="Ada Lin" />)
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  })
})

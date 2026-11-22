import { render, screen } from '@testing-library/react'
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

  test('draws what it is given in place of what it draws from the name, its letters or its pattern', () => {
    const { container } = render(
      <Avatar name="Ada Lin">
        <svg data-testid="picture" />
      </Avatar>,
    )
    expect([...container.querySelectorAll('svg')]).toEqual([screen.getByTestId('picture')])
    expect(container.textContent).toBe('')
  })

  test('is hidden from assistive technology, beside the name written out', () => {
    const { container } = render(<Avatar name="Ada Lin" />)
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { ARRIVES } from './arrival'

test('an item is marked once its own animation ends, not one of what it holds or draws', () => {
  render(
    <ul>
      <li {...ARRIVES}>
        <span>Fern</span>
      </li>
    </ul>,
  )
  const item = screen.getByRole('listitem')
  fireEvent.animationEnd(screen.getByText('Fern'))
  fireEvent.animationEnd(item, { pseudoElement: '::after' })
  expect(item.hasAttribute('data-arrived')).toBe(false)
  fireEvent.animationEnd(item)
  expect(item.hasAttribute('data-arrived')).toBe(true)
})

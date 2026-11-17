import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { initialsOf } from './avatar'

afterEach(cleanup)

describe('the initials of a name', () => {
  test('are the first letters of its first two words, in capitals', () => {
    expect(initialsOf('Ada')).toBe('A')
    expect(initialsOf('lin  mei ')).toBe('LM')
    expect(initialsOf('Ada Grace Lin')).toBe('AG')
  })

  test('are its first character, where its words have no spaces between them', () => {
    expect(initialsOf('林小梅')).toBe('林')
  })

  test('are nothing, where there is no name', () => {
    expect(initialsOf('  ')).toBe('')
  })
})

describe.each(EACH_STYLE)('an Avatar drawn by %s', (_, { Avatar }) => {
  test('draws the initials of the name it stands for', () => {
    const { container } = render(<Avatar name="Ada Lin" />)
    expect(container.textContent).toBe('AL')
  })

  test('is hidden from assistive technology, beside the name written out', () => {
    const { container } = render(<Avatar name="Ada Lin" />)
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  })
})

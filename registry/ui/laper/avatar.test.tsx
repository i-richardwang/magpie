import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { Avatar, lettersOf } from './avatar'

afterEach(cleanup)

describe('the letters on a disc', () => {
  test('are the name’s first two characters, in capitals', () => {
    expect(lettersOf('Ada Lin')).toBe('AD')
    expect(lettersOf('  sam ')).toBe('SA')
    expect(lettersOf('A')).toBe('A')
  })

  test('are its first character, in a script that writes a word as one', () => {
    expect(lettersOf('林小梅')).toBe('林')
    expect(lettersOf('김민지')).toBe('김')
  })

  test('are nothing, where there is no name', () => {
    expect(lettersOf('  ')).toBe('')
  })

  test('are what an Avatar draws', () => {
    const { container } = render(<Avatar name="Ada Lin" />)
    expect(container.textContent).toBe('AD')
  })
})

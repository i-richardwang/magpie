import { render } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { Avatar, lettersOf } from './avatar'

describe('a laper Avatar', () => {
  test('draws as its letters the name’s first two characters, in capitals', () => {
    expect(lettersOf('Ada Lin')).toBe('AD')
    expect(lettersOf('  sam ')).toBe('SA')
    expect(lettersOf('A')).toBe('A')
  })

  test('draws as its letters the name’s first character, in a script that writes a word as one', () => {
    expect(lettersOf('林小梅')).toBe('林')
    expect(lettersOf('김민지')).toBe('김')
  })

  test('draws no letters where there is no name', () => {
    expect(lettersOf('  ')).toBe('')
  })

  test('draws the letters lettersOf reads', () => {
    const { container } = render(<Avatar name="Ada Lin" />)
    expect(container.textContent).toBe('AD')
  })
})

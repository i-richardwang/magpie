import { describe, expect, test } from 'vitest'

import { matchedSpans } from './search'

describe('what a search matched', () => {
  test('is every place each word of the term occurs, whatever its case', () => {
    expect(matchedSpans('Parus minor', 'p M')).toEqual([
      [0, 1],
      [6, 7],
    ])
    expect(matchedSpans('tomtit tom', 'tom')).toEqual([
      [0, 3],
      [7, 10],
    ])
  })

  test('joins words that overlap, in order', () => {
    expect(matchedSpans('nightingale', 'tingale nighting')).toEqual([[0, 11]])
    expect(matchedSpans('abcdef', 'cde bcd')).toEqual([[1, 5]])
  })

  test('is nothing for a term not in the text, or no term', () => {
    expect(matchedSpans('bulbul', 'sparrow')).toEqual([])
    expect(matchedSpans('bulbul', '  ')).toEqual([])
  })
})

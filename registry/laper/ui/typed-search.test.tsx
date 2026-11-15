import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { TYPING_MS } from './search'
import { useTypedSearch } from './typed-search'

afterEach(cleanup)

/** The hook over a search that answers what it was asked, recording each ask. */
function typing(first: string) {
  const asks: string[] = []
  const client = new QueryClient()
  const query = (asked: string) => ({
    queryKey: ['search', asked],
    queryFn: async () => {
      asks.push(asked)
      return [`found ${asked}`]
    },
  })
  const hook = renderHook(({ term }) => useTypedSearch(term, query), {
    initialProps: { term: first },
    wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  })
  return { asks, ...hook }
}

describe('a search as one types', () => {
  test('asks once typing has rested, for what was typed last', async () => {
    const { asks, result, rerender } = typing('k')
    rerender({ term: 'ki' })
    rerender({ term: 'kit' })
    expect(result.current.searching).toBe(true)
    await waitFor(() => expect(result.current.found).toEqual(['found kit']))
    expect(asks).toEqual(['kit'])
    expect(result.current.searching).toBe(false)
  })

  test('ends at once when the field is emptied, and never asks for nothing', async () => {
    const { asks, result, rerender } = typing('kit')
    await waitFor(() => expect(result.current.found).toEqual(['found kit']))
    rerender({ term: '' })
    expect(result.current).toEqual({ found: undefined, searching: false })
    await act(() => new Promise((resolve) => setTimeout(resolve, TYPING_MS * 2)))
    expect(asks).toEqual(['kit'])
  })
})

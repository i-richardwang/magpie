import { QueryClient, QueryClientProvider, queryOptions } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { advance, fakeClock } from '../../../testing/clock'
import { TYPING_MS, useTypedSearch } from './typed-search'

fakeClock()

/**
 * A made-up search: what it finds for a term names the term, once the term's gate (if it has
 * one) opens. It does not turn itself off for an empty term: the hook must not ask for one.
 * The signal each term was asked with is kept in `signals`.
 */
function renderSearch(gate: Record<string, Promise<void>>, signals: Record<string, AbortSignal> = {}) {
  const client = new QueryClient()
  const search = (asked: string) =>
    queryOptions({
      queryKey: ['made-up', asked],
      queryFn: async ({ signal }) => {
        signals[asked] = signal
        await gate[asked]
        return [`found ${asked}`]
      },
    })
  return renderHook(({ term }) => useTypedSearch(term, search), {
    initialProps: { term: '' },
    wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  })
}

/** A gate, and what opens it. */
function gated() {
  let open = () => {}
  const gate = new Promise<void>((resolve) => {
    open = resolve
  })
  return { gate, open }
}

describe('a search as one types', () => {
  test('keeps what it found while the next term is on its way', async () => {
    const ab = gated()
    const search = renderSearch({ ab: ab.gate })
    search.rerender({ term: 'a' })
    expect(search.result.current).toEqual({ found: undefined, searching: true })
    await advance(TYPING_MS)
    await waitFor(() => expect(search.result.current).toEqual({ found: ['found a'], searching: false }))

    search.rerender({ term: 'ab' })
    await advance(TYPING_MS)
    expect(search.result.current).toEqual({ found: ['found a'], searching: true })
    ab.open()
    await waitFor(() => expect(search.result.current).toEqual({ found: ['found ab'], searching: false }))
  })

  test('never shows what an earlier search found under a new one', async () => {
    const b = gated()
    const search = renderSearch({ b: b.gate })
    search.rerender({ term: 'a' })
    await advance(TYPING_MS)
    await waitFor(() => expect(search.result.current.found).toEqual(['found a']))

    search.rerender({ term: '' })
    expect(search.result.current).toEqual({ found: undefined, searching: false })
    search.rerender({ term: 'b' })
    expect(search.result.current).toEqual({ found: undefined, searching: true })
    // Past the pause, while b's results are on their way: nothing, not a's.
    await advance(TYPING_MS + 100)
    expect(search.result.current).toEqual({ found: undefined, searching: true })
    b.open()
    await waitFor(() => expect(search.result.current).toEqual({ found: ['found b'], searching: false }))
  })

  test('asks once typing has rested, for what was typed last, and never for nothing', async () => {
    const signals: Record<string, AbortSignal> = {}
    const search = renderSearch({}, signals)
    // A key at a quarter of the pause: quicker than typing rests.
    for (const term of ['a', 'ab', 'abc']) {
      search.rerender({ term })
      await advance(TYPING_MS / 4)
    }
    await waitFor(() => expect(search.result.current).toEqual({ found: ['found abc'], searching: false }))
    search.rerender({ term: '' })
    await advance(TYPING_MS + 100)
    expect(Object.keys(signals)).toEqual(['abc'])
  })

  test('aborts a search typed past', async () => {
    const signals: Record<string, AbortSignal> = {}
    const search = renderSearch({ a: gated().gate, ab: gated().gate }, signals)
    search.rerender({ term: 'a' })
    await advance(TYPING_MS)
    await waitFor(() => expect(signals.a).toBeDefined())

    search.rerender({ term: 'ab' })
    await advance(TYPING_MS)
    await waitFor(() => expect(signals.ab).toBeDefined())
    expect(signals.a?.aborted).toBe(true)
    expect(signals.ab?.aborted).toBe(false)
  })
})

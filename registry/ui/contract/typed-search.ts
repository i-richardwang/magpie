import type { QueryKey, UseQueryOptions } from '@tanstack/react-query'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'

// A search of the server as one types, whatever style draws the field it is typed in: it asks
// once typing has rested, a request typed past is aborted by the query that takes over, and
// what was found last stays until the new results come. "Last" is within one search: emptying
// the field ends it, so what an earlier search found never stands in for a new one's. What it
// reports is what a SearchInput or a Combobox shows: the results, and `searching`.

/** How long typing rests before a search asks for what was typed. */
export const TYPING_MS = 200

/**
 * What `query` finds for `term` (undefined while nothing is typed, and while a new search has
 * found nothing yet), and `searching` from the first key until what is shown was found for what
 * is typed.
 */
export function useTypedSearch<T, K extends QueryKey>(
  term: string,
  query: (asked: string) => UseQueryOptions<T, Error, T, K>,
) {
  const typed = term.trim()
  // Capture the last visible answer when asking a new question. Clearing ends that search.
  const [request, setRequest] = useState<{ term: string; previous?: T | undefined }>({ term: '' })
  const asked = typed === '' ? '' : request.term
  if (typed === '' && request.term !== '') setRequest({ term: '' })

  const options = query(asked)
  const answer = useQuery({ ...options, ...(asked === '' && { enabled: false }) })
  // A query observer may supply a placeholder from before the field was cleared.
  // Only actual query data can replace the last answer from this search.
  const data = answer.data !== undefined && !answer.isPlaceholderData ? answer.data : request.previous
  const found = asked === '' ? undefined : data
  const ask = useEffectEvent((next: string) => setRequest({ term: next, previous: found }))

  useEffect(() => {
    if (typed === asked) return
    const timer = setTimeout(() => ask(typed), TYPING_MS)
    return () => clearTimeout(timer)
  }, [typed, asked])

  return { found, searching: typed !== '' && (asked !== typed || answer.isFetching) }
}

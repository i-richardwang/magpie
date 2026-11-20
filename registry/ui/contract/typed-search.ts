import type { QueryKey, UseQueryOptions } from '@tanstack/react-query'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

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
  // What is asked: what is typed, once typing has rested; nothing, at once, when the field is
  // emptied.
  const [asked, setAsked] = useState('')
  if (typed === '' && asked !== '') setAsked('')
  useEffect(() => {
    if (typed === '') return
    const timer = setTimeout(() => setAsked(typed), TYPING_MS)
    return () => clearTimeout(timer)
  }, [typed])

  const options = query(asked)
  // Nothing asked is nothing looked for, whatever the query would make of an empty term.
  const answer = useQuery({ ...options, ...(asked === '' && { enabled: false }) })
  // What this search found last, until it finds more.
  const [found, setFound] = useState<T>()
  if (asked === '' && found !== undefined) setFound(undefined)
  if (answer.data !== undefined && answer.data !== found) setFound(answer.data)
  return { found, searching: typed !== '' && (asked !== typed || answer.isFetching) }
}

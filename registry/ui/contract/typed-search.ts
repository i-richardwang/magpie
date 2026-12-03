import type { QueryKey, UseQueryOptions } from '@tanstack/react-query'
import { hashKey, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import type { Retry } from './section'

// A search of the server as one types, whatever style draws the field it is typed in: it asks
// once typing has rested, a request typed past is aborted by the query that takes over, and
// what was found last stays until the new results come, whether the question changed with what
// was typed or with what the query filters by. "Last" is within one search: emptying the field
// ends it, so what an earlier search found never stands in for a new one's. A question that
// could not be answered is reported (`failure`, as a Section takes it), not answered with what
// an earlier one found. What it reports is what a SearchInput or a Combobox shows: the results,
// and `searching`.

/** How long typing rests before a search asks for what was typed. */
export const TYPING_MS = 200

/**
 * What came of a question a search asked (its query's key, hashed): what it found, or nothing,
 * as it could not be answered.
 */
interface Answer<T> {
  question: string
  found: T | undefined
}

/**
 * What `query` finds for `term` (undefined while nothing is typed, while a new search has found
 * nothing yet, and while what is asked could not be answered), `searching` from the first key
 * until what is shown was found for what is typed, and `failure` while what is asked could not
 * be answered, with the way to ask again.
 */
export function useTypedSearch<T, K extends QueryKey>(
  term: string,
  query: (asked: string) => UseQueryOptions<T, Error, T, K>,
) {
  const typed = term.trim()
  const [asked, setAsked] = useState('')
  if (typed === '' && asked !== '') setAsked('')

  const options = query(asked)
  const answer = useQuery({ ...options, ...(asked === '' && { enabled: false }) })
  const question = hashKey(options.queryKey)
  // What has come of the search: the question asked, once the query answers it or fails to, and
  // until then the last that did. Only the query's own data answers: a placeholder it shows in
  // the meantime may be from before the field was emptied.
  const [last, setLast] = useState<Answer<T>>()
  let now = last
  if (asked === '') now = undefined
  else if (answer.data !== undefined && !answer.isPlaceholderData) now = { question, found: answer.data }
  else if (answer.isLoadingError) now = { question, found: undefined }
  if (now?.question !== last?.question || now?.found !== last?.found) setLast(now)

  const failure: Retry | undefined =
    now?.question === question && now.found === undefined
      ? { onRetry: () => void answer.refetch(), retrying: answer.isFetching }
      : undefined

  useEffect(() => {
    if (typed === asked) return
    const timer = setTimeout(() => setAsked(typed), TYPING_MS)
    return () => clearTimeout(timer)
  }, [typed, asked])

  return {
    found: now?.found,
    searching: typed !== '' && (asked !== typed || answer.isFetching),
    failure,
  }
}

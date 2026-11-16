import { Button as BaseButton } from '@base-ui/react/button'
import { Input } from '@base-ui/react/input'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useRef } from 'react'

import { useLabels } from '../contract/labels'
import { CloseIcon, SearchIcon } from './icons'
import { POPUP_HEAD } from './popup'
import { Skeleton } from './skeleton'
import { Spinner } from './spinner'

// What is typed to search with, drawn one way wherever it is: the magnifying glass, the field
// typed into, and at its end what the search is doing (searching, or a button that empties
// it). It is Laper's command palette's row (EP), on shadcn's input group: the edge, the glow
// and the padding belong to the row, and the input inside it has none. A palette, a list in a
// popup and a page's own field all draw it; Base UI's Autocomplete or Combobox renders the
// input where one drives it.

/**
 * How a search's row sits:
 * - `field`: on its own on a page, a field's well, glowing under the pointer and in focus;
 * - `palette`: the head of the command palette, a line under it, as Laper's;
 * - `popup`: the head of a popup's list, edge to edge across its card, a line under it.
 */
export type SearchLook = 'field' | 'palette' | 'popup'

const LOOKS: Record<SearchLook, { row: string; icon: string }> = {
  field: { row: 'field h-9 w-full gap-2 rounded-xl px-3 text-body', icon: 'size-3.5' },
  palette: { row: 'w-full gap-3 px-4 py-3 text-body', icon: 'size-4' },
  // Its width the card's own, as wide as its margins reach past the padding: a full width would stop short of the edge.
  popup: { row: `${POPUP_HEAD} h-10 gap-2 px-3.5 text-caption`, icon: 'size-3.5' },
}

/**
 * A search's row. `input` is what renders the field (Base UI's Autocomplete.Input or
 * Combobox.Input; a plain Input by default), and `end` what stands at its end. A press anywhere
 * on the row but on a button there puts the caret in the field.
 */
export function SearchField(props: {
  look?: SearchLook
  input?: useRender.RenderProp
  end?: React.ReactNode
  inputProps: React.ComponentProps<'input'>
}) {
  const { look = 'field' } = props
  const field = useRef<HTMLInputElement>(null)
  const input = useRender({
    defaultTagName: 'input',
    render: props.input ?? <Input />,
    ref: field,
    props: mergeProps<'input'>(
      {
        type: 'text',
        autoComplete: 'off',
        spellCheck: false,
        className:
          'h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-2 [&::-webkit-search-cancel-button]:appearance-none',
      },
      props.inputProps,
    ),
  })
  const row = useRender({
    defaultTagName: 'div',
    props: {
      className: `flex cursor-text items-center ${LOOKS[look].row}`,
      onMouseDown(event: React.MouseEvent) {
        const target = event.target as HTMLElement
        if (target === field.current || target.closest('button')) return
        event.preventDefault()
        field.current?.focus()
      },
      children: (
        <>
          <SearchIcon className={`text-ink-2 ${LOOKS[look].icon}`} />
          {input}
          {props.end && <span className="-mr-1 flex shrink-0 items-center gap-1 text-ink-2">{props.end}</span>}
        </>
      ),
    },
  })
  return row
}

/** The round button at a search's end that empties it: 28px, grey, ink under the pointer. Render it through the part that clears (Combobox.Clear) where one does. */
export function SearchClear(
  props: Omit<React.ComponentProps<'button'>, 'children'> & { render?: useRender.RenderProp },
) {
  const labels = useLabels()
  const { render, ...rest } = props
  return useRender({
    render: render ?? <BaseButton />,
    props: mergeProps<'button'>(
      {
        type: 'button',
        'aria-label': labels.clear,
        className:
          'flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors duration-(--duration-fast) ease-standard hover:text-ink',
        children: <CloseIcon className="size-3.5" />,
      },
      rest,
    ),
  })
}

/** At a search's end while what it found is on its way. */
export function SearchSpinner() {
  return (
    <span className="flex size-7 items-center justify-center">
      <Spinner />
    </span>
  )
}

/** Laper's palette's rows while the first results are on their way (EP): four, each a bar of its own length. */
const SKELETON_WIDTHS = ['w-3/5', 'w-2/5', 'w-1/2', 'w-1/3']

export function SearchSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-0.5">
      {SKELETON_WIDTHS.map((width) => (
        <div key={width} className="flex h-9 items-center px-2">
          <Skeleton className={`h-3.5 ${width}`} />
        </div>
      ))}
    </div>
  )
}

/**
 * A page's search of what it lists: the field, a spinner while the list follows what was
 * typed, and once something is typed the button that empties it (Escape empties it too).
 */
export function SearchInput(props: {
  'aria-label': string
  placeholder: string
  value: string
  onValueChange: (value: string) => void
  searching?: boolean
}) {
  const { value, onValueChange, searching = false } = props
  return (
    <SearchField
      inputProps={{
        type: 'search',
        enterKeyHint: 'search',
        'aria-label': props['aria-label'],
        placeholder: props.placeholder,
        value,
        onChange: (event) => onValueChange(event.target.value),
        onKeyDown: (event) => {
          if (event.key === 'Escape' && value) {
            event.preventDefault()
            onValueChange('')
          }
        },
      }}
      end={searching ? <SearchSpinner /> : value && <SearchClear onClick={() => onValueChange('')} />}
    />
  )
}

/** How long typing rests before a search asks for what was typed. */
export const TYPING_MS = 200

/**
 * What a search's status line says to assistive technology: that it is searching, or how many
 * it found, and how many of them are listed where that is fewer; nothing before anything is
 * found, as a list that found nothing says so itself.
 */
export function SearchStatus(props: { searching?: boolean; found: number; listed?: number }) {
  const labels = useLabels()
  const { searching = false, found, listed = found } = props
  if (searching) return labels.searching
  return found === 0 ? null : labels.found(found, listed)
}

/**
 * `text` with what `term` matched in it marked, as Laper's palette marks it (n3): each word of
 * the term, wherever it is, whatever its case, on the brand's light green.
 */
export function Highlight({ text, term }: { text: string; term: string }) {
  const spans = matchedSpans(text, term)
  if (spans.length === 0) return text
  const parts: React.ReactNode[] = []
  let at = 0
  for (const [start, end] of spans) {
    if (start > at) parts.push(text.slice(at, start))
    parts.push(
      <mark key={start} className="rounded-sm bg-mark text-ink">
        {text.slice(start, end)}
      </mark>,
    )
    at = end
  }
  if (at < text.length) parts.push(text.slice(at))
  return parts
}

/** Where each word of `term` occurs in `text`, ignoring case, as [start, end) spans, overlapping ones joined, in order. */
export function matchedSpans(text: string, term: string): [number, number][] {
  const lower = text.toLowerCase()
  const found: [number, number][] = []
  for (const word of term.toLowerCase().split(/\s+/).filter(Boolean)) {
    for (let at = lower.indexOf(word); at !== -1; at = lower.indexOf(word, at + word.length))
      found.push([at, at + word.length])
  }
  found.sort((a, b) => a[0] - b[0])
  const joined: [number, number][] = []
  for (const span of found) {
    const last = joined.at(-1)
    if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1])
    else joined.push([...span])
  }
  return joined
}

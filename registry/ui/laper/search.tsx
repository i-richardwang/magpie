import { Button as BaseButton } from '@base-ui/react/button'
import { Input } from '@base-ui/react/input'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useRef } from 'react'

import { useLabels } from '../contract/labels'
import type { SearchInputProps } from '../contract/search'
import { CloseIcon, SearchIcon } from './icons'
import { POPUP_HEAD } from './popup'
import { Skeleton } from './skeleton'
import { Spinner } from './spinner'

// What is typed to search with: the field typed into, and at its end what the search is doing
// (searching, or a button that empties it). In a palette or a popup's head it is Laper's
// command palette's row (EP), the magnifying glass before the field; on a page it is Laper's
// own search field (its gallery's icon search), with no glass. It is built on shadcn's input
// group: the edge, the ring and the padding belong to the row, and the input inside it has
// none. Base UI's Autocomplete or Combobox renders the input where one drives it.

/**
 * How a search's row sits:
 * - `field`: on its own on a page, Laper's gallery search with no glass: the page's colour inside a
 *   hairline on 6px corners, 12px words, its placeholder the ink at half strength, and in focus a
 *   1px ring of the brand round its edge, nothing under the pointer;
 * - `palette`: the head of the command palette, a line under it, as Laper's;
 * - `popup`: the head of a popup's list, edge to edge across its card, a line under it.
 */
export type SearchLook = 'field' | 'palette' | 'popup'

const LOOKS: Record<SearchLook, { row: string; icon: string | null; input?: string; end?: string }> = {
  // As tall as its 12px line and 8px over and under, what stands at its end overhanging that
  // padding rather than growing it; as wide as its place, which a block fills unless given a width.
  field: {
    row: 'gap-2 rounded-md border border-line bg-page px-3 py-2 text-caption focus-within:ring-1 focus-within:ring-brand',
    icon: null,
    input: 'h-lh placeholder:text-ink/50',
    end: '-my-2',
  },
  // The glass in ink, as Laper's palette draws it (its colour is the row's own).
  palette: { row: 'w-full gap-3 px-4 py-3 text-body', icon: 'size-4 text-ink' },
  // Its width the card's own, as wide as its margins reach past the padding: a full width would stop short of the edge.
  popup: { row: `${POPUP_HEAD} h-10 gap-2 px-3.5 text-caption`, icon: 'size-3.5 text-ink-2' },
}

/**
 * A search's row. `input` is what renders the field (Base UI's Autocomplete.Input or
 * Combobox.Input; a plain Input by default), and `end` what stands at its end. A press anywhere
 * on the row but on a button there puts the caret in the field.
 */
export function SearchField(props: {
  look?: SearchLook | undefined
  input?: useRender.RenderProp | undefined
  end?: React.ReactNode | undefined
  inputProps: React.ComponentProps<'input'>
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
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
        className: `min-w-0 flex-1 bg-transparent text-ink outline-none [&::-webkit-search-cancel-button]:appearance-none ${LOOKS[look].input ?? 'h-full placeholder:text-ink-2'}`,
      },
      props.inputProps,
    ),
  })
  const row = useRender({
    defaultTagName: 'div',
    props: {
      className: `flex cursor-text items-center ${LOOKS[look].row} ${props.className ?? ''}`,
      onMouseDown(event: React.MouseEvent) {
        const target = event.target as HTMLElement
        if (target === field.current || target.closest('button')) return
        event.preventDefault()
        field.current?.focus()
      },
      children: (
        <>
          {LOOKS[look].icon && <SearchIcon className={LOOKS[look].icon} />}
          {input}
          {props.end && (
            <span className={`-mr-1 flex shrink-0 items-center gap-1 text-ink-2 ${LOOKS[look].end ?? ''}`}>
              {props.end}
            </span>
          )}
        </>
      ),
    },
  })
  return row
}

/** The round button at a search's end that empties it: 28px, grey, ink under the pointer. Render it through the part that clears (Combobox.Clear) where one does. */
export function SearchClear(
  props: Omit<React.ComponentProps<'button'>, 'children'> & { render?: useRender.RenderProp | undefined },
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

/** Laper's palette's rows while the first results are on their way: four, each a bar of its own length, within Laper's 35% to 70%. */
const SKELETON_WIDTHS = ['w-3/5', 'w-2/5', 'w-1/2', 'w-7/20']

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
export function SearchInput(props: SearchInputProps) {
  const { value, onValueChange, searching = false } = props
  return (
    <SearchField
      className={props.className}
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

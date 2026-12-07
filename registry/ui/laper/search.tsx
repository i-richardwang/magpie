import { Button as BaseButton } from '@base-ui/react/button'
import { Input } from '@base-ui/react/input'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useRef } from 'react'

import { useClearButtonProps } from '../contract/clearable'
import type { SearchInputProps } from '../contract/search'
import { clearOnEscape } from '../contract/search'
import { useCommittedText } from '../contract/typing'
import { CloseIcon, SearchIcon } from './icons'
import { FieldPlaceholder, PLACEHELD, PLACEHOLDER_STACK } from './input'
import { Skeleton } from './skeleton'
import { Spinner } from './spinner'
import { termWords } from './tree'

// What is typed to search with: the field typed into, and at its end what the search is doing
// (searching, or a button that empties it). In the command palette it is Laper's command
// palette's row (EP), the magnifying glass before the field; on a page it is Laper's own search
// field (its gallery's icon search), with no glass. The edge, the ring and the padding belong to
// the row; the input inside it has none.

/**
 * How a search's row sits:
 * - `field`: on its own on a page, Laper's gallery search with no glass: the page's colour inside a
 *   hairline on 6px corners, 12px words, its placeholder the ink at half strength, and in focus a
 *   1px ring of the brand round its edge, nothing under the pointer;
 * - `palette`: the head of the command palette, a line under it, as Laper's.
 */
type SearchLook = 'field' | 'palette'

const LOOKS: Record<
  SearchLook,
  { row: string; icon: string | null; input: string; placeholder: string; end?: string }
> = {
  // As tall as its 12px line and 8px over and under, what stands at its end overhanging that
  // padding rather than growing it; as wide as its place unless given a width, never as what it
  // holds.
  field: {
    row: 'own:w-full own:min-w-0 gap-2 rounded-md border border-line bg-page px-3 py-2 text-caption focus-within:ring-1 focus-within:ring-brand',
    icon: null,
    input: 'h-lh',
    placeholder: 'text-ink/50',
    end: '-my-2',
  },
  // The glass in ink, as Laper's palette draws it (its colour is the row's own).
  palette: {
    row: 'own:w-full gap-3 px-4 py-3 text-body',
    icon: 'size-4 text-ink',
    input: 'h-full',
    placeholder: 'text-ink-2',
  },
}

/**
 * A search's row. `input` is what renders the field (the palette's Autocomplete.Input; a plain
 * Input by default), and `end` what stands at its end, given only while something stands there,
 * so the field runs to the row's end while nothing does: what it shows is cut short there with
 * an ellipsis, what was typed while the field is left, the placeholder wherever the caret is
 * (FieldPlaceholder). A press anywhere on the row but on a button there puts the caret in the
 * field.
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
        className: `w-full min-w-0 bg-transparent text-ellipsis text-ink outline-none [&::-webkit-search-cancel-button]:appearance-none ${PLACEHELD} ${LOOKS[look].input}`,
      },
      props.inputProps,
    ),
  })
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a press on the row's padding only moves the caret into its field, which the keyboard reaches itself
    <div
      className={`flex cursor-text items-center ${LOOKS[look].row} ${props.className ?? ''}`}
      onMouseDown={(event) => {
        const target = event.target as HTMLElement
        if (target === field.current || target.closest('button')) return
        event.preventDefault()
        field.current?.focus()
      }}
    >
      {LOOKS[look].icon && <SearchIcon className={LOOKS[look].icon} />}
      <span className={`${PLACEHOLDER_STACK} min-w-0 flex-1`}>
        {input}
        <FieldPlaceholder text={props.inputProps.placeholder} className={LOOKS[look].placeholder} />
      </span>
      {props.end && (
        <span className={`-mr-1 flex shrink-0 items-center gap-1 text-ink-2 ${LOOKS[look].end ?? ''}`}>
          {props.end}
        </span>
      )}
    </div>
  )
}

/** The round button at a search's end that empties it: 28px, grey, ink under the pointer. Render it through the part that clears (Combobox.Clear) where one does. */
export function ClearButton(
  props: Omit<React.ComponentProps<'button'>, 'children'> & { render?: useRender.RenderProp | undefined },
) {
  const { render, ...rest } = props
  return useRender({
    render: render ?? <BaseButton />,
    props: mergeProps<'button'>(
      useClearButtonProps(),
      {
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
 * A page's search of what it lists: the field, and at its end a spinner while the list follows
 * what was typed, or once something is typed the button that empties it (Escape empties it too).
 * Room is kept for them only while they show, the field being as wide as its place whatever
 * stands in it, so it never grows as one types. Its owner is told what is typed once it is
 * committed, not each key of a word being composed.
 */
export function SearchInput(props: SearchInputProps) {
  const { value, onValueChange, searching = false } = props
  const text = useCommittedText(value, onValueChange)
  return (
    <SearchField
      className={props.className}
      inputProps={{
        type: 'search',
        enterKeyHint: 'search',
        'aria-label': props['aria-label'],
        placeholder: props.placeholder,
        ...text,
        onKeyDown: clearOnEscape(value, () => onValueChange('')),
      }}
      end={searching ? <SearchSpinner /> : value !== '' && <ClearButton onClick={() => onValueChange('')} />}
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
  for (const word of termWords(term)) {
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

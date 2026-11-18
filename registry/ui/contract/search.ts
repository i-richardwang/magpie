import { useLabels } from './labels'

/**
 * What a search's status line says to assistive technology, inside the status part Base UI
 * gives a Combobox or an Autocomplete: that it is searching, or how many it found, and how
 * many of them are listed where that is fewer; nothing before anything is found, as a list
 * that found nothing says so itself.
 */
export function SearchStatus(props: { searching?: boolean | undefined; found: number; listed?: number | undefined }) {
  const labels = useLabels()
  const { searching = false, found, listed = found } = props
  if (searching) return labels.searching
  return found === 0 ? null : labels.found(found, listed)
}

/**
 * A page's search of what it lists, in every style: a field (`type="search"`, a searchbox to a
 * screen reader, named by `aria-label`) whose text is held by its caller, which narrows the
 * list as it is typed. Once something is typed, Escape empties it, and so does a button for a
 * pointer (`Labels.clear`); while the list follows what was typed (`searching`), the field
 * shows work under way. How long typing rests before the caller searches is the caller's.
 */
export interface SearchInputProps {
  /** What it searches, as a screen reader names the field: "Search people". */
  'aria-label': string
  /** What it searches, in a few words, shown while it is empty. */
  placeholder?: string | undefined
  /** What is typed. */
  value: string
  /** Each change to what is typed, `''` as it is emptied. */
  onValueChange: (value: string) => void
  /** The list is following what was typed. */
  searching?: boolean | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

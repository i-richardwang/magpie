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

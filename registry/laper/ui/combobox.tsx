import { Combobox } from '@base-ui/react/combobox'
import { useMemo, useState } from 'react'

import { FIELD_INPUT } from './form'
import { CheckIcon, CloseIcon } from './icons'
import { Spinner } from './motion'
import { OPTION, OPTION_CHECK, OPTION_LIST, POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'

// Choosing one of many that are searched for rather than listed: typed into like a field,
// with what the search found in a list under it.

/** An option found: what it is, and a line on it. */
export interface SearchOption {
  value: string
  label: string
  detail?: string
}

const sameOption = (a: SearchOption | null, b: SearchOption | null) =>
  a === b || (a !== null && b !== null && a.value === b.value && a.label === b.label && a.detail === b.detail)
const sameOptions = (a: SearchOption[], b: SearchOption[]) =>
  a.length === b.length && a.every((option, index) => sameOption(option, b[index]))

/**
 * `next`, kept as the object it was while it is `equal` to the last one. Base UI tells a new
 * choice, or a new list while nothing has been typed, by reference, and writes the chosen label
 * over the field when either changes; an owner rebuilds both on every render, so each key typed
 * would be written over.
 */
function useSteady<T>(next: T, equal: (a: T, b: T) => boolean): T {
  const [held, setHeld] = useState(next)
  if (held === next || equal(held, next)) return held
  setHeld(next)
  return next
}

/**
 * A choice from a search: the field shows the chosen option and, typed into, searches
 * through `onSearch`, its owner answering with `options`; the list opens as one types. The
 * chosen option stays in the list whatever was searched for. Emptying the field only starts a
 * new search; with `clearable`, a button empties the choice.
 */
export function SearchSelect(props: {
  'aria-label': string
  value: SearchOption | null
  options: SearchOption[]
  onSearch: (term: string) => void
  onValueChange: (value: SearchOption | null) => void
  /** While the options for what was typed are on their way. */
  searching?: boolean
  /** While a choice is saved: the field holds it, takes no other, fades as a disabled field does and shows a spinner. */
  loading?: boolean
  clearable?: boolean
  placeholder?: string
  /** What the list says when the search found nothing. */
  empty: string
}) {
  const { onSearch, onValueChange, searching = false, loading = false, clearable = false } = props
  const value = useSteady(props.value, sameOption)
  const options = useSteady(props.options, sameOptions)
  const items = useMemo(
    () => (value && !options.some((option) => option.value === value.value) ? [value, ...options] : options),
    [value, options],
  )
  return (
    <Combobox.Root
      items={items}
      value={value}
      onValueChange={(next, details) => {
        // Emptying the field starts a new search; only a pick, or 清除, changes the choice.
        if (details.reason === 'input-clear') details.cancel()
        else onValueChange(next)
      }}
      onInputValueChange={(term, { reason }) => {
        if (reason === 'input-change' || reason === 'input-clear') onSearch(term)
      }}
      itemToStringLabel={(option: SearchOption) => option.label}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
      openOnInputClick={false}
      disabled={loading}
    >
      <Combobox.InputGroup className="relative">
        <Combobox.Input
          aria-label={props['aria-label']}
          aria-busy={loading}
          placeholder={props.placeholder}
          className={`${FIELD_INPUT} truncate pr-9`}
        />
        <span className="absolute inset-y-0 right-1 flex items-center text-ink-3">
          {loading ? (
            <span className="flex size-7 items-center justify-center">
              <Spinner />
            </span>
          ) : (
            clearable &&
            value && (
              <Combobox.Clear
                aria-label="清除"
                className="flex size-7 cursor-pointer items-center justify-center rounded-lg hover:text-ink"
              >
                <CloseIcon className="size-3.5" />
              </Combobox.Clear>
            )
          )}
        </span>
      </Combobox.InputGroup>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={POPUP_OFFSET} className={POPUP_LAYER}>
          <Combobox.Popup aria-busy={searching} className={`${POPUP_CARD} w-(--anchor-width) min-w-80`}>
            <Combobox.Status className="flex items-center gap-2 p-2 text-ink-2 empty:hidden">
              {searching && <Spinner />}
            </Combobox.Status>
            <Combobox.Empty className="p-2 text-ink-2 empty:hidden">{!searching && props.empty}</Combobox.Empty>
            <Combobox.List className={`${OPTION_LIST} empty:hidden`}>
              {(option: SearchOption) => (
                <Combobox.Item key={option.value} value={option} className={OPTION}>
                  <span className="min-w-0">
                    <span className="block truncate">{option.label}</span>
                    {option.detail && <span className="block truncate text-ink-2">{option.detail}</span>}
                  </span>
                  <Combobox.ItemIndicator className={OPTION_CHECK}>
                    <CheckIcon className="size-4" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

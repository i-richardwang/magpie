import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { useState } from 'react'

import type { AutocompleteOption, AutocompleteProps } from '../contract/autocomplete'
import { FIELD_INPUT } from './input'
import { OPTION_LIST, POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'
import { Highlight, SearchSkeleton, SearchSpinner, SearchStatus } from './search'

// A line of text with suggestions under it: Base UI's Autocomplete, drawn as Laper's field is
// (the input's well) with the card its combobox opens, what was typed marked in each
// suggestion as the combobox marks a search. Its value is the text; a suggestion fills it in.

/** A suggestion's row: a select's option, with no check to keep room for. */
const SUGGESTION = 'popup-item flex items-center p-2'

/**
 * Typed into, it reports the text through `onValueChange`, its owner answering with `options`,
 * `searching` while they are on their way; a spinner stands at the field's end meanwhile. The
 * list opens as one types, or on a press, while it has something to show.
 */
export function Autocomplete(props: AutocompleteProps) {
  const { options, value, defaultValue, onValueChange, searching = false, empty, disabled = false } = props
  // What was typed, which each suggestion marks; Base UI holds it where the owner does not.
  const [typed, setTyped] = useState(defaultValue ?? '')
  const term = value ?? typed
  // Base UI opens the list on an empty one too; it is kept shut while it would show nothing.
  const [wanted, setWanted] = useState(false)
  const showing = options.length > 0 || searching || empty !== undefined
  return (
    <BaseAutocomplete.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(text) => {
        setTyped(text)
        onValueChange?.(text)
      }}
      itemToStringValue={(option: AutocompleteOption) => option.value}
      filter={null}
      open={wanted && showing}
      onOpenChange={setWanted}
      openOnInputClick
      disabled={disabled}
      name={props.name}
    >
      <BaseAutocomplete.InputGroup className={`relative ${props.className ?? ''}`}>
        <BaseAutocomplete.Input
          aria-label={props['aria-label']}
          placeholder={props.placeholder}
          className={`${FIELD_INPUT} truncate ${searching ? 'pr-9' : ''}`}
        />
        {searching && (
          <span className="absolute inset-y-0 right-1 flex items-center text-ink-3">
            <SearchSpinner />
          </span>
        )}
      </BaseAutocomplete.InputGroup>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={POPUP_OFFSET} className={POPUP_LAYER}>
          <BaseAutocomplete.Popup aria-busy={searching} className={`${POPUP_CARD} w-(--anchor-width)`}>
            <BaseAutocomplete.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseAutocomplete.Status>
            <BaseAutocomplete.Empty>
              {searching ? <SearchSkeleton /> : empty && <p className="p-2 text-ink-2">{empty}</p>}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List
              aria-busy={searching}
              className={`${OPTION_LIST} transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60`}
            >
              {(option: AutocompleteOption) => (
                <BaseAutocomplete.Item key={option.value} value={option} className={SUGGESTION}>
                  <span className="truncate">
                    <Highlight text={option.label ?? option.value} term={term} />
                  </span>
                </BaseAutocomplete.Item>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </BaseAutocomplete.Root>
  )
}

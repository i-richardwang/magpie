import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { useState } from 'react'

import type { AutocompleteOption, AutocompleteProps } from '../contract/autocomplete'
import { FIELD_INPUT } from './input'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'
import { SearchSkeleton, SearchSpinner, SearchStatus } from './search'

// A line of text with suggestions under it: Base UI's Autocomplete. The field is Laper's input
// (hu); the list is the one its chat opens as an @ is typed (MentionMenu): the card its selects
// open, rows 8px in all round lit in the accent's grey under the pointer's hand or the keys, at
// most 208px of them, and its line for nothing found a step taller. Its value is the text; a
// suggestion fills it in.

/** A suggestion's row, as the chat's (MentionMenu): 12px in the ink, 8px corners, the accent's grey under the hand or the keys. */
const SUGGESTION =
  'flex w-full cursor-pointer items-center gap-2 rounded-lg p-2 text-left text-ink outline-none select-none transition-colors duration-(--duration-fast) ease-standard data-highlighted:bg-hover'

/**
 * Typed into, it reports the text through `onValueChange`, its owner answering with `options`,
 * `searching` while they are on their way; a spinner stands at the field's end meanwhile. The
 * list opens as one types, or on a press, while it has something to show.
 */
export function Autocomplete(props: AutocompleteProps) {
  const { options, value, defaultValue, onValueChange, searching = false, empty, disabled = false } = props
  // Base UI opens the list on an empty one too; it is kept shut while it would show nothing.
  const [wanted, setWanted] = useState(false)
  const showing = options.length > 0 || searching || empty !== undefined
  return (
    <BaseAutocomplete.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(text) => onValueChange?.(text)}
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
              {searching ? <SearchSkeleton /> : empty && <p className="px-2 py-3 text-ink-2">{empty}</p>}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List
              aria-busy={searching}
              className="max-h-[min(var(--available-height),13rem)] scroll-py-1.5 overflow-y-auto [scrollbar-width:none] transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60"
            >
              {(option: AutocompleteOption) => (
                <BaseAutocomplete.Item key={option.value} value={option} className={SUGGESTION}>
                  <span className="min-w-0 flex-1 truncate">{option.label ?? option.value}</span>
                </BaseAutocomplete.Item>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </BaseAutocomplete.Root>
  )
}

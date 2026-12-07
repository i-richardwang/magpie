import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { useId } from 'react'

import type { AutocompleteOption, AutocompleteProps } from '../contract/autocomplete'
import { AutocompleteRoot } from '../contract/autocomplete'
import { SearchStatus } from '../contract/search'
import { FIELD_INPUT, FieldPlaceholder, PLACEHELD, PLACEHOLDER_STACK } from './input'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'
import { SearchSkeleton, SearchSpinner } from './search'

// A line of text with suggestions under it: Base UI's Autocomplete. The field is Laper's input
// (hu); the list is the one its chat opens as an @ is typed (MentionMenu): the card its selects
// open, 288px wide from the field's start, its heading in small grey capitals, rows 8px in all
// round lit in the accent's grey under the pointer's hand or the keys, at most 208px of them,
// the first lit as it opens, and its line for nothing found a step taller. Its value is the
// text; a suggestion fills it in.

/**
 * A suggestion's row, as the chat's (MentionMenu): a popup's row lit in the hover grey, 8px in
 * all round, in the ink, under the hand; its icon 16px in the ink 8px before its words, and
 * its line under them in Laper's 11px grey.
 */
const SUGGESTION = 'popup-item-hover flex w-full cursor-pointer items-center gap-2 p-2 text-left text-ink'

/**
 * Typed into, it reports the text through `onValueChange`, its owner answering with `options`,
 * `searching` while they are on their way; a spinner stands at the field's end meanwhile, in
 * room what is typed always leaves it, so the text does not move as a search starts. The
 * placeholder runs on into that room while nothing is searched for, cut short there with an
 * ellipsis. The list opens as one types, or on a press, while it has something to show.
 */
export function Autocomplete(props: AutocompleteProps) {
  const {
    options,
    searching = false,
    empty,
    heading,
    placeholder,
    'aria-label': label,
    className = '',
    ...root
  } = props
  const headingId = useId()
  return (
    <AutocompleteRoot options={options} searching={searching} empty={empty} {...root}>
      <BaseAutocomplete.InputGroup className={`relative ${PLACEHOLDER_STACK} own:h-9 own:w-full ${className}`}>
        <BaseAutocomplete.Input
          aria-label={label}
          placeholder={placeholder}
          className={`${FIELD_INPUT} h-full truncate pr-9 ${PLACEHELD}`}
        />
        <FieldPlaceholder
          text={placeholder}
          className={`border border-transparent pl-3 text-body text-ink-2 ${searching ? 'pr-9' : 'pr-3'}`}
        />
        {searching && (
          <span className="absolute inset-y-0 right-1 flex items-center text-ink-3">
            <SearchSpinner />
          </span>
        )}
      </BaseAutocomplete.InputGroup>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={POPUP_OFFSET} align="start" className={POPUP_LAYER}>
          <BaseAutocomplete.Popup className={`${POPUP_CARD} w-72`}>
            <BaseAutocomplete.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseAutocomplete.Status>
            {heading && (
              <p id={headingId} className="px-2 pt-0.5 pb-1 text-caption font-medium text-ink-2 uppercase">
                {heading}
              </p>
            )}
            <BaseAutocomplete.Empty>
              {searching ? <SearchSkeleton /> : empty && <p className="px-2 py-3 text-ink-2">{empty}</p>}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List
              aria-labelledby={heading && headingId}
              aria-busy={searching || undefined}
              className="max-h-[min(var(--available-height),13rem)] scroll-py-1.5 overflow-y-auto scroll-hidden transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60"
            >
              {(option: AutocompleteOption) => (
                <BaseAutocomplete.Item key={option.value} value={option} className={SUGGESTION}>
                  {option.icon && (
                    <span aria-hidden="true" className="flex shrink-0 [&>svg]:size-4">
                      {option.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block wrap-anywhere">{option.label ?? option.value}</span>
                    {option.detail && (
                      <span className="block text-[11px] text-ink-2 wrap-anywhere">{option.detail}</span>
                    )}
                  </span>
                </BaseAutocomplete.Item>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </AutocompleteRoot>
  )
}

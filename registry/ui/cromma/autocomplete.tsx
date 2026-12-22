import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { clsx } from 'clsx'
import { useId } from 'react'

import type { AutocompleteOption, AutocompleteProps } from '../contract/autocomplete'
import { AutocompleteRoot } from '../contract/autocomplete'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { InputStack } from './input'
import { OptionWords } from './listbox'
import { PopupArea } from './popup-area'
import { Spinner } from './spinner'

// A line of text with suggestions under it: the field in the input's shell
// (styles/cromma/parts/input.css), and under it the list a Select opens (listbox.css), with
// styles/cromma/components/autocomplete.css, headed where it is given a heading, each suggestion
// led by its icon and with its line under it where it has them. A press on the field opens it
// where there is something to show, its first suggestion lit; a spinner stands at the field's
// end while the suggestions are on their way, as at the end of a SearchInput.

export function Autocomplete(props: AutocompleteProps) {
  const { options, searching = false, empty, heading, placeholder, 'aria-label': label, className, ...root } = props
  const labels = useLabels()
  const headingId = useId()
  return (
    <AutocompleteRoot options={options} searching={searching} empty={empty} {...root}>
      <BaseAutocomplete.InputGroup className={clsx('cromma-input', className)}>
        <InputStack placeholder={placeholder}>
          <BaseAutocomplete.Input aria-label={label} placeholder={placeholder} className="cromma-input-control" />
        </InputStack>
        {searching && (
          <span className="cromma-autocomplete-end">
            <Spinner size="sm" />
          </span>
        )}
      </BaseAutocomplete.InputGroup>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={5} align="start" className="cromma-listbox-positioner">
          <BaseAutocomplete.Popup className="cromma-menu-surface cromma-listbox">
            <BaseAutocomplete.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseAutocomplete.Status>
            {heading && (
              <p id={headingId} className="cromma-autocomplete-heading">
                {heading}
              </p>
            )}
            <BaseAutocomplete.Empty className="cromma-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseAutocomplete.Empty>
            <PopupArea>
              <BaseAutocomplete.List
                aria-labelledby={heading && headingId}
                aria-busy={searching || undefined}
                className="cromma-listbox-list"
              >
                {(option: AutocompleteOption) => (
                  <BaseAutocomplete.Item key={option.value} value={option} className="cromma-listbox-item">
                    {option.icon && (
                      <span aria-hidden="true" className="cromma-autocomplete-icon">
                        {option.icon}
                      </span>
                    )}
                    <OptionWords label={option.label ?? option.value} detail={option.detail} />
                  </BaseAutocomplete.Item>
                )}
              </BaseAutocomplete.List>
            </PopupArea>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </AutocompleteRoot>
  )
}

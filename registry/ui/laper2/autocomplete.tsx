import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { clsx } from 'clsx'
import { useId } from 'react'

import type { AutocompleteOption, AutocompleteProps } from '../contract/autocomplete'
import { AutocompleteRoot } from '../contract/autocomplete'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { InputStack, inputShell } from './input'
import { Spinner } from './spinner'

// A line of text with suggestions under it. Laper has none: the field is its Input, in the
// input's shell (styles/laper2/parts/input.css), and under it the list a select opens
// (listbox.css), with styles/laper2/components/autocomplete.css, headed where it is given a
// heading, each suggestion led by its icon and with its line under it where it has them. A
// press on the field opens it where there is something to show, its first suggestion lit; a
// spinner stands at the field's end while the suggestions are on their way, as at the end of a
// SearchInput.

export function Autocomplete(props: AutocompleteProps) {
  const { options, searching = false, empty, heading, placeholder, 'aria-label': label, className, ...root } = props
  const labels = useLabels()
  const headingId = useId()
  return (
    <AutocompleteRoot options={options} searching={searching} empty={empty} {...root}>
      <BaseAutocomplete.InputGroup className={clsx(inputShell('md'), className)}>
        <InputStack placeholder={placeholder}>
          <BaseAutocomplete.Input aria-label={label} placeholder={placeholder} className="laper2-input-control" />
        </InputStack>
        {searching && (
          <span className="laper2-autocomplete-end">
            <Spinner size="sm" />
          </span>
        )}
      </BaseAutocomplete.InputGroup>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={6} align="start" className="laper2-listbox-positioner">
          <BaseAutocomplete.Popup className="laper2-chassis laper2-menu-surface laper2-listbox">
            <BaseAutocomplete.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseAutocomplete.Status>
            {heading && (
              <p id={headingId} className="laper2-autocomplete-heading">
                {heading}
              </p>
            )}
            <BaseAutocomplete.Empty className="laper2-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List
              aria-labelledby={heading && headingId}
              aria-busy={searching || undefined}
              className="laper2-listbox-list"
            >
              {(option: AutocompleteOption) => (
                <BaseAutocomplete.Item key={option.value} value={option} className="laper2-listbox-item">
                  {option.icon && (
                    <span aria-hidden="true" className="laper2-autocomplete-icon">
                      {option.icon}
                    </span>
                  )}
                  {option.detail ? (
                    <span className="laper2-listbox-item-text">
                      <span className="laper2-listbox-item-label">{option.label ?? option.value}</span>
                      <span className="laper2-listbox-item-detail">{option.detail}</span>
                    </span>
                  ) : (
                    <span className="laper2-listbox-item-label">{option.label ?? option.value}</span>
                  )}
                </BaseAutocomplete.Item>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </AutocompleteRoot>
  )
}

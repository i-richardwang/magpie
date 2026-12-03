import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { clsx } from 'clsx'
import { useId } from 'react'

import type { AutocompleteOption, AutocompleteProps as ContractProps } from '../contract/autocomplete'
import { AutocompleteRoot } from '../contract/autocomplete'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { inputShell } from './input'
import { Spinner } from './spinner'

// A line of text with suggestions under it, drawn in the input's shell (styles/wren/components/
// input.css), and under it the list a select opens (listbox.css), on the raised surface, with
// autocomplete.css, headed where it is given a heading, each suggestion led by its icon and with
// its line under it where it has them. A press on the field opens it where there is something to
// show, its first suggestion lit; a spinner stands at the field's end while the suggestions are on
// their way, in a place kept for it.

/** The contract's Autocomplete, with what may stand at the field's end. */
export type AutocompleteProps = ContractProps & {
  /** What stands after what is typed: an icon, a unit. A spinner stands in its place while searching. */
  suffix?: React.ReactNode | undefined
}

export function Autocomplete(props: AutocompleteProps) {
  const {
    options,
    searching = false,
    empty,
    heading,
    placeholder,
    'aria-label': label,
    suffix,
    className,
    ...root
  } = props
  const labels = useLabels()
  const headingId = useId()
  return (
    <AutocompleteRoot options={options} searching={searching} empty={empty} {...root}>
      <BaseAutocomplete.InputGroup className={clsx(inputShell('md'), className)}>
        <BaseAutocomplete.Input aria-label={label} placeholder={placeholder} className="wren-input-control" />
        <span className="wren-input-slot wren-autocomplete-end">
          {suffix && <span className="wren-input-slot wren-autocomplete-suffix">{suffix}</span>}
          {searching && <Spinner size="sm" />}
        </span>
      </BaseAutocomplete.InputGroup>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={4} className="wren-listbox-positioner">
          <BaseAutocomplete.Popup className="wren-listbox wren-autocomplete-popup">
            <BaseAutocomplete.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseAutocomplete.Status>
            {heading && (
              <p id={headingId} className="wren-autocomplete-heading">
                {heading}
              </p>
            )}
            <BaseAutocomplete.Empty className="wren-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List
              aria-labelledby={heading && headingId}
              aria-busy={searching || undefined}
              className="wren-listbox-list wren-autocomplete-list"
            >
              {(option: AutocompleteOption) => (
                <BaseAutocomplete.Item key={option.value} value={option} className="wren-listbox-item">
                  {option.icon && (
                    <span aria-hidden="true" className="wren-autocomplete-icon">
                      {option.icon}
                    </span>
                  )}
                  {option.detail ? (
                    <span className="wren-listbox-item-text">
                      <span className="wren-listbox-item-label">{option.label ?? option.value}</span>
                      <span className="wren-listbox-item-detail">{option.detail}</span>
                    </span>
                  ) : (
                    <span className="wren-listbox-item-label">{option.label ?? option.value}</span>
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

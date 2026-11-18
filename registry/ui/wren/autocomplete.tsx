import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { clsx } from 'clsx'

import type { AutocompleteOption, AutocompleteProps as ContractProps } from '../contract/autocomplete'
import { AutocompleteRoot } from '../contract/autocomplete'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { inputShell } from './input'
import { Spinner } from './spinner'

// A line of text with suggestions under it, drawn in the input's shell (styles/wren/components/
// input.css), and under it the list a select opens (listbox.css), on the raised surface, with
// autocomplete.css. A press on the field opens it where there is something to show; a spinner
// stands at the field's end while the suggestions are on their way.

/** The contract's Autocomplete, with what may stand at the field's end. */
export type AutocompleteProps = ContractProps & {
  /** What stands after what is typed: an icon, a unit. A spinner takes its place while searching. */
  suffix?: React.ReactNode | undefined
}

export function Autocomplete(props: AutocompleteProps) {
  const { options, searching = false, empty, placeholder, 'aria-label': label, suffix, className, ...root } = props
  const labels = useLabels()
  const end = searching ? <Spinner size="sm" /> : suffix
  return (
    <AutocompleteRoot options={options} searching={searching} empty={empty} {...root}>
      <BaseAutocomplete.InputGroup className={clsx(inputShell('md'), className)}>
        <BaseAutocomplete.Input aria-label={label} placeholder={placeholder} className="wren-input-control" />
        {end && <span className="wren-input-slot">{end}</span>}
      </BaseAutocomplete.InputGroup>
      <BaseAutocomplete.Portal>
        <BaseAutocomplete.Positioner sideOffset={4} className="wren-listbox-positioner">
          <BaseAutocomplete.Popup
            aria-busy={searching || undefined}
            data-searching={searching ? '' : undefined}
            className="wren-listbox wren-autocomplete-popup"
          >
            <BaseAutocomplete.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseAutocomplete.Status>
            <BaseAutocomplete.Empty className="wren-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseAutocomplete.Empty>
            <BaseAutocomplete.List className="wren-listbox-list wren-autocomplete-list">
              {(option: AutocompleteOption) => (
                <BaseAutocomplete.Item key={option.value} value={option} className="wren-listbox-item">
                  <span className="wren-listbox-item-label">{option.label ?? option.value}</span>
                </BaseAutocomplete.Item>
              )}
            </BaseAutocomplete.List>
          </BaseAutocomplete.Popup>
        </BaseAutocomplete.Positioner>
      </BaseAutocomplete.Portal>
    </AutocompleteRoot>
  )
}

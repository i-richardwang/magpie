import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { clsx } from 'clsx'
import { Check, ChevronDown, X } from 'lucide-react'

import type { ComboboxOption, ComboboxProps } from '../contract/combobox'
import { clearKeys } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { Spinner } from './spinner'

// One choice from many, found by a search, drawn as a select that searches: the select's
// trigger (styles/wren/components/select.css), showing the choice and a chevron that turns
// over as it opens, the cross that empties the choice before the chevron, and the list a
// select opens (listbox.css), headed by the search, ruled off under it, the focus in it, a
// spinner at its end while the options are on their way (combobox.css). Each option's line
// stands under its label, the chosen one ticked.

export function Combobox(props: ComboboxProps) {
  const {
    options,
    value,
    onValueChange,
    onSearch,
    searching = false,
    empty,
    placeholder,
    searchPlaceholder = placeholder,
    'aria-label': label,
    disabled = false,
    clearable = false,
    name,
    className,
  } = props
  const labels = useLabels()
  const canClear = clearable && value !== null && !disabled
  return (
    <BaseCombobox.Root
      items={options}
      value={value}
      onValueChange={(next) => onValueChange(next)}
      onInputValueChange={(typed, { reason }) => {
        // Typing searches, and so does the search emptied, by Clear or as the popup closes.
        if (reason === 'input-change' || reason === 'input-clear' || reason === 'clear-press') onSearch(typed)
      }}
      itemToStringLabel={(option: ComboboxOption) => option.label}
      itemToStringValue={(option: ComboboxOption) => option.value}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
      autoHighlight
      disabled={disabled}
      name={name}
    >
      <span
        className={clsx('wren-select wren-select-md wren-select-field', canClear && 'wren-select-clearable', className)}
      >
        <BaseCombobox.Trigger
          aria-label={label}
          {...clearKeys(canClear, () => onValueChange(null))}
          className="wren-select-trigger wren-combobox-trigger"
        >
          <span className="wren-select-value" data-placeholder={value === null ? '' : undefined}>
            <BaseCombobox.Value placeholder={placeholder} />
          </span>
          <BaseCombobox.Icon className="wren-select-chevron">
            <ChevronDown aria-hidden="true" size={14} />
          </BaseCombobox.Icon>
        </BaseCombobox.Trigger>
        {canClear && (
          // Beside the trigger, not in it, as a button may not hold another; the keyboard
          // clears from the trigger, so this is for a pointer and no stop for Tab.
          <BaseCombobox.Clear aria-label={labels.clear} className="wren-select-clear">
            <X aria-hidden="true" size={14} />
          </BaseCombobox.Clear>
        )}
      </span>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner side="bottom" align="start" sideOffset={6} className="wren-listbox-positioner">
          <BaseCombobox.Popup aria-label={label} aria-busy={searching || undefined} className="wren-listbox">
            <div className="wren-combobox-search">
              <BaseCombobox.Input
                aria-label={label && labels.searchFor(label)}
                placeholder={searchPlaceholder}
                className="wren-combobox-search-input"
              />
              {searching && <Spinner size="sm" />}
            </div>
            <BaseCombobox.Status className="sr-only">
              {searching ? labels.searching : options.length > 0 && labels.found(options.length, options.length)}
            </BaseCombobox.Status>
            <BaseCombobox.Empty className="wren-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseCombobox.Empty>
            <BaseCombobox.List className="wren-listbox-list wren-combobox-list">
              {(option: ComboboxOption) => (
                <BaseCombobox.Item key={option.value} value={option} className="wren-listbox-item">
                  <span className="wren-combobox-item-text">
                    <span className="wren-combobox-item-label">{option.label}</span>
                    {option.detail && <span className="wren-combobox-item-detail">{option.detail}</span>}
                  </span>
                  <BaseCombobox.ItemIndicator className="wren-listbox-item-tick">
                    <Check aria-hidden="true" size={14} />
                  </BaseCombobox.ItemIndicator>
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  )
}

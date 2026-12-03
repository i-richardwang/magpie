import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { clsx } from 'clsx'
import { Check, ChevronDown, X } from 'lucide-react'

import { clearKeys, useClearButtonProps } from '../contract/clearable'
import type { ComboboxOption, ComboboxProps } from '../contract/combobox'
import { ComboboxRoot } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { Spinner } from './spinner'
import { Truncate, TruncateTrigger } from './truncate'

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
    onTermChange,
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
  const clearButton = useClearButtonProps()
  const canClear = clearable && value !== null && !disabled
  return (
    <ComboboxRoot
      options={options}
      value={value}
      onValueChange={onValueChange}
      onTermChange={onTermChange}
      disabled={disabled}
      name={name}
    >
      <span
        className={clsx('wren-select wren-select-md wren-select-field', canClear && 'wren-select-clearable', className)}
      >
        <TruncateTrigger>
          <BaseCombobox.Trigger
            aria-label={label}
            {...clearKeys(canClear, () => onValueChange(null))}
            className="wren-select-trigger wren-combobox-trigger"
          >
            <span className="wren-select-value" data-placeholder={value === null || undefined}>
              <Truncate>
                <BaseCombobox.Value placeholder={placeholder} />
              </Truncate>
            </span>
            <BaseCombobox.Icon className="wren-select-chevron">
              <ChevronDown aria-hidden="true" size={14} />
            </BaseCombobox.Icon>
          </BaseCombobox.Trigger>
        </TruncateTrigger>
        {canClear && (
          // Beside the trigger, not in it, as a button may not hold another.
          <BaseCombobox.Clear {...clearButton} className="wren-clear-button wren-select-clear">
            <X aria-hidden="true" size={14} />
          </BaseCombobox.Clear>
        )}
      </span>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner side="bottom" align="start" sideOffset={6} className="wren-listbox-positioner">
          <BaseCombobox.Popup aria-label={label} className="wren-listbox">
            <div className="wren-combobox-search">
              <BaseCombobox.Input
                aria-label={label && labels.searchFor(label)}
                placeholder={searchPlaceholder}
                className="wren-combobox-search-input"
              />
              {searching && <Spinner size="sm" />}
            </div>
            <BaseCombobox.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseCombobox.Status>
            <BaseCombobox.Empty className="wren-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseCombobox.Empty>
            <BaseCombobox.List aria-busy={searching || undefined} className="wren-listbox-list wren-combobox-list">
              {(option: ComboboxOption) => (
                <BaseCombobox.Item key={option.value} value={option} className="wren-listbox-item">
                  <span className="wren-listbox-item-text">
                    <span className="wren-listbox-item-label">{option.label}</span>
                    {option.detail && <span className="wren-listbox-item-detail">{option.detail}</span>}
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
    </ComboboxRoot>
  )
}

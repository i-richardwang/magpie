import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { clsx } from 'clsx'
import { Check, Search, X } from 'lucide-react'

import type { ComboboxOption, ComboboxProps } from '../contract/combobox'
import { useComboboxItems } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { inputShell } from './input'
import { Spinner } from './spinner'

// One choice from many, found by typing, drawn in the input's shell (styles/wren/components/
// input.css) with combobox.css: a magnifying glass before what is typed, and under it the list
// a select opens (listbox.css), on the raised surface, the chosen option ticked. It opens as
// one types, not on a press, so it has no chevron to promise one.

export function Combobox(props: ComboboxProps) {
  const {
    options,
    onValueChange,
    onSearch,
    searching = false,
    empty,
    placeholder,
    'aria-label': label,
    disabled = false,
    clearable = false,
    name,
    className,
  } = props
  const labels = useLabels()
  const { value, items } = useComboboxItems(props.value, options)
  return (
    <BaseCombobox.Root
      items={items}
      value={value}
      onValueChange={(next, details) => {
        // Emptying the field starts a new search; only a pick, or Clear (the button, or Escape
        // on the closed field) where it is clearable, changes the choice.
        if (details.reason === 'input-clear' || (details.reason === 'escape-key' && !clearable)) details.cancel()
        else onValueChange(next)
      }}
      onInputValueChange={(typed, details) => {
        if (details.reason === 'escape-key' && !clearable) details.cancel()
        else if (details.reason === 'input-change' || details.reason === 'input-clear') onSearch(typed)
      }}
      itemToStringLabel={(option: ComboboxOption) => option.label}
      itemToStringValue={(option: ComboboxOption) => option.value}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
      openOnInputClick={false}
      disabled={disabled}
      name={name}
    >
      <BaseCombobox.InputGroup className={clsx(inputShell('md'), className)}>
        {/* A magnifying glass: what is typed is searched, not opened. */}
        <span className="wren-input-slot">
          <Search aria-hidden="true" size={14} />
        </span>
        <BaseCombobox.Input aria-label={label} placeholder={placeholder} className="wren-input-control" />
        {searching ? (
          <span className="wren-input-slot">
            <Spinner size="sm" />
          </span>
        ) : (
          clearable &&
          value &&
          !disabled && (
            <BaseCombobox.Clear aria-label={labels.clear} className="wren-combobox-clear">
              <X aria-hidden="true" size={14} />
            </BaseCombobox.Clear>
          )
        )}
      </BaseCombobox.InputGroup>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner side="bottom" align="start" sideOffset={6} className="wren-listbox-positioner">
          <BaseCombobox.Popup aria-busy={searching || undefined} className="wren-listbox">
            <BaseCombobox.Status className="sr-only">
              {searching ? labels.searching : options.length > 0 && labels.found(options.length, options.length)}
            </BaseCombobox.Status>
            <BaseCombobox.Empty className="wren-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : empty}
            </BaseCombobox.Empty>
            <BaseCombobox.List className="wren-listbox-list">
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

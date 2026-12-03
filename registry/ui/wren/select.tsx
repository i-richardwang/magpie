import { Select as BaseSelect } from '@base-ui/react/select'
import { clsx } from 'clsx'
import { Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'

import { clearKeys } from '../contract/clearable'
import type { SelectProps as ContractProps, SelectValue } from '../contract/select'
import { selectKey } from '../contract/select'
import { ClearButton } from './clear-button'
import { Truncate, TruncateTrigger } from './truncate'

// One choice from a list, drawn by styles/wren/components/select.css: a trigger in the look of
// wren's input, edged on a light page and filled on a dark one, its chevron turning over as
// the list opens under it (listbox.css), on the raised surface, at least as wide as the
// trigger and as wide as its longest option, the chosen option ticked.

const SIZES = {
  sm: 'wren-select-sm',
  md: 'wren-select-md',
}

const VARIANTS = {
  field: 'wren-select-field',
  ghost: 'wren-select-ghost',
}

/** The contract's Select, with what only wren's takes. */
export type SelectProps<Value extends SelectValue = string> = ContractProps<Value> & {
  /**
   * `field` unless given: in a form, drawn as the inputs around it. `ghost` has no shell until
   * the pointer is over it, for a toolbar or a table's cell, where a row of shells is noise.
   */
  variant?: keyof typeof VARIANTS | undefined
  /**
   * Offers to empty the choice: a cross in the trigger while something is chosen, and
   * Backspace or Delete on the trigger, each reporting `null`. Only a select whose value can
   * be `null` is cleared.
   */
  clearable?: (null extends Value ? boolean : never) | undefined
}

export function Select<Value extends SelectValue = string>(props: SelectProps<Value>) {
  const {
    options,
    value,
    defaultValue = null,
    onValueChange,
    disabled = false,
    placeholder,
    'aria-label': label,
    name,
    size = 'md',
    variant = 'field',
    clearable = false,
    className,
  } = props
  // What is chosen while the app holds none: a clear empties it here, which Base UI's own
  // uncontrolled value would not let it do.
  const [held, setHeld] = useState<Value | null>(defaultValue)
  const chosen = value === undefined ? held : value

  // Null comes only from an option whose value is null, or from a clear, which only a select
  // whose value can be null offers: either way, what is reported is a Value.
  const choose = (next: Value | null) => {
    setHeld(next)
    onValueChange?.(next as Value)
  }

  const canClear = clearable && chosen !== null && !disabled
  const clear = () => choose(null)

  return (
    <span
      className={clsx('wren-select', SIZES[size], VARIANTS[variant], canClear && 'wren-select-clearable', className)}
    >
      <BaseSelect.Root<Value> items={options} value={chosen} onValueChange={choose} disabled={disabled} name={name}>
        <TruncateTrigger>
          <BaseSelect.Trigger aria-label={label} {...clearKeys(canClear, clear)} className="wren-select-trigger">
            <span className="wren-select-value">
              <Truncate>
                <BaseSelect.Value placeholder={placeholder} />
              </Truncate>
            </span>
            <BaseSelect.Icon className="wren-select-chevron">
              <ChevronDown aria-hidden="true" size={14} />
            </BaseSelect.Icon>
          </BaseSelect.Trigger>
        </TruncateTrigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            side="bottom"
            align="start"
            sideOffset={6}
            alignItemWithTrigger={false}
            className="wren-listbox-positioner"
          >
            <BaseSelect.Popup className="wren-listbox wren-select-popup">
              <BaseSelect.List className="wren-listbox-list">
                {options.map((option) => (
                  <BaseSelect.Item
                    key={selectKey(option.value)}
                    value={option.value}
                    disabled={option.disabled}
                    className="wren-listbox-item"
                  >
                    <BaseSelect.ItemText className="wren-listbox-item-label">{option.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="wren-listbox-item-tick">
                      <Check aria-hidden="true" size={14} />
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
      {canClear && (
        // Beside the trigger, not in it, as a button may not hold another.
        <ClearButton onClear={clear} className="wren-select-clear" />
      )}
    </span>
  )
}

import { Select as BaseSelect } from '@base-ui/react/select'
import { clsx } from 'clsx'
import { Check, ChevronDown, X } from 'lucide-react'
import { useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { SelectProps as ContractProps } from '../contract/select'

// One choice from a list, drawn by styles/wren/components/select.css: a trigger in the look of
// wren's input, edged on a light page and filled on a dark one, its chevron turning over as
// the list opens under it, on the raised surface, the chosen option ticked.

const SIZES = {
  sm: 'wren-select-sm',
  md: 'wren-select-md',
}

const VARIANTS = {
  field: 'wren-select-field',
  ghost: 'wren-select-ghost',
}

/** The contract's Select, with what only wren's takes. */
export type SelectProps<Value extends string | null = string> = ContractProps<Value> & {
  /** `md` unless given; `sm` for a toolbar, a table's cell, a card's head. */
  size?: keyof typeof SIZES
  /**
   * `field` unless given: in a form, drawn as the inputs around it. `ghost` has no shell until
   * the pointer is over it, for a toolbar or a table's cell, where a row of shells is noise.
   */
  variant?: keyof typeof VARIANTS
  /** `trigger` unless given: the list as wide as the trigger. `content` lets it grow to fit its labels. */
  popupWidth?: 'trigger' | 'content'
  /**
   * Offers to empty the choice: a cross in the trigger while something is chosen, and
   * Backspace or Delete on the trigger, each reporting `null`. Only a select whose value can
   * be `null` is cleared.
   */
  clearable?: null extends Value ? boolean : never
}

export function Select<Value extends string | null = string>(props: SelectProps<Value>) {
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
    popupWidth = 'trigger',
    clearable = false,
    className,
  } = props
  const labels = useLabels()
  const trigger = useRef<HTMLButtonElement>(null)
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
  const clear = () => {
    choose(null)
    trigger.current?.focus()
  }

  return (
    <span
      className={clsx('wren-select', SIZES[size], VARIANTS[variant], canClear && 'wren-select-clearable', className)}
    >
      <BaseSelect.Root<Value>
        items={options}
        value={chosen}
        onValueChange={choose}
        disabled={disabled}
        name={name}
        modal={false}
      >
        <BaseSelect.Trigger
          ref={trigger}
          aria-label={label}
          aria-keyshortcuts={canClear ? 'Backspace Delete' : undefined}
          onKeyDown={(event) => {
            if (!canClear || (event.key !== 'Backspace' && event.key !== 'Delete')) return
            event.preventDefault()
            choose(null)
          }}
          className="wren-select-trigger"
        >
          <BaseSelect.Value placeholder={placeholder} className="wren-select-value" />
          <BaseSelect.Icon className="wren-select-chevron">
            <ChevronDown aria-hidden="true" size={14} />
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            side="bottom"
            align="start"
            sideOffset={6}
            alignItemWithTrigger={false}
            className="wren-select-positioner"
          >
            <BaseSelect.Popup
              className={clsx('wren-select-popup', popupWidth === 'content' && 'wren-select-popup-content')}
            >
              <BaseSelect.List className="wren-select-list">
                {options.map((option) => (
                  <BaseSelect.Item
                    key={String(option.value)}
                    value={option.value}
                    disabled={option.disabled}
                    className="wren-select-item"
                  >
                    <BaseSelect.ItemText className="wren-select-item-label">{option.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="wren-select-item-tick">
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
        // Beside the trigger, not in it, as a button may not hold another. The keyboard clears
        // from the trigger, so this is for a pointer and is no stop for Tab; a press on it
        // leaves the focus where it was.
        <button
          type="button"
          tabIndex={-1}
          aria-label={labels.clear}
          onMouseDown={(event) => event.preventDefault()}
          onClick={clear}
          className="wren-select-clear"
        >
          <X aria-hidden="true" size={14} />
        </button>
      )}
    </span>
  )
}

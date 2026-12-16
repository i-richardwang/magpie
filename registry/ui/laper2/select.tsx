import { Select as BaseSelect } from '@base-ui/react/select'
import { clsx } from 'clsx'

import type { SelectProps as ContractProps, SelectValue } from '../contract/select'
import { selectKey } from '../contract/select'
import { ChevronBigDownGlyph, ChevronDownGlyph, TickGlyph } from './glyphs'
import { Spinner } from './spinner'
import type { TriggerLook } from './trigger'
import { triggerBox } from './trigger'
import { Truncate, TruncateTrigger } from './truncate'

// One choice from a list, as Laper's select: the field a choice is shown in
// (styles/laper2/parts/trigger.css), the choice and a chevron at its end, and under it the list
// on Laper's menu surface (listbox.css), at least as wide as the field and as wide as its
// longest option (styles/laper2/components/select.css), the chosen option ticked at its end. A
// compact or a pill select opens the list as Laper's dropdown select opens its menu.

/** The contract's Select, with what only laper2's takes. */
export type SelectProps<Value extends SelectValue = string> = ContractProps<Value> & {
  /** `field` unless given; a `compact` or a `pill` select has the one size, its own (trigger.ts). */
  variant?: TriggerLook | undefined
  /**
   * While a choice is saved: the chosen option stays, with Laper's loader in place of the
   * chevron, and no other can be chosen; the trigger keeps the focus, busy, as a loading
   * Button does.
   */
  loading?: boolean | undefined
}

/**
 * What ends a trigger: its chevron in the part that holds it (`icon`: a Select's or a
 * Combobox's Icon), the field's small one or the others' large one, or Laper's loader in its
 * place while `loading`.
 */
export function TriggerEnd(props: {
  look: TriggerLook
  loading: boolean
  icon: React.ComponentType<{ className?: string; children: React.ReactNode }>
}) {
  const { look, loading, icon: Icon } = props
  if (loading)
    return (
      <span className="laper2-trigger-busy">
        <Spinner size="sm" />
      </span>
    )
  return (
    <Icon className="laper2-trigger-chevron">{look === 'field' ? <ChevronDownGlyph /> : <ChevronBigDownGlyph />}</Icon>
  )
}

/**
 * A choice from a short list. Space, Enter and the arrow keys open it; the option reached is
 * lit in the menu's grey, and the list is gone at once on closing, as Laper's select's is.
 */
export function Select<Value extends SelectValue = string>(props: SelectProps<Value>) {
  const {
    options,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    loading = false,
    placeholder,
    'aria-label': label,
    name,
    size = 'md',
    variant = 'field',
    className,
  } = props

  return (
    <span className={clsx(triggerBox(size, variant), className)}>
      <BaseSelect.Root<Value>
        items={options}
        value={value}
        defaultValue={defaultValue}
        // Base UI reports null only for an option whose value is null, so what it reports is a Value.
        onValueChange={(next) => onValueChange?.(next as Value)}
        disabled={disabled}
        readOnly={loading}
        name={name}
      >
        <TruncateTrigger>
          <BaseSelect.Trigger aria-label={label} aria-busy={loading || undefined} className="laper2-trigger-control">
            <span className="laper2-trigger-value">
              <Truncate>
                <BaseSelect.Value placeholder={placeholder} />
              </Truncate>
            </span>
            <TriggerEnd look={variant} loading={loading} icon={BaseSelect.Icon} />
          </BaseSelect.Trigger>
        </TruncateTrigger>
        <BaseSelect.Portal>
          <BaseSelect.Positioner
            side="bottom"
            align="start"
            sideOffset={4}
            alignItemWithTrigger={false}
            className="laper2-listbox-positioner"
          >
            <BaseSelect.Popup
              className={clsx(
                'laper2-chassis laper2-menu-surface laper2-listbox laper2-select-popup',
                variant !== 'field' && 'laper2-select-dropdown',
              )}
            >
              <BaseSelect.List className="laper2-listbox-list">
                {options.map((option) => (
                  <BaseSelect.Item
                    key={selectKey(option.value)}
                    value={option.value}
                    disabled={option.disabled}
                    className="laper2-listbox-item laper2-select-item"
                  >
                    <BaseSelect.ItemText className="laper2-listbox-item-label">{option.label}</BaseSelect.ItemText>
                    <BaseSelect.ItemIndicator className="laper2-listbox-item-tick laper2-select-tick">
                      <TickGlyph />
                    </BaseSelect.ItemIndicator>
                  </BaseSelect.Item>
                ))}
              </BaseSelect.List>
            </BaseSelect.Popup>
          </BaseSelect.Positioner>
        </BaseSelect.Portal>
      </BaseSelect.Root>
    </span>
  )
}

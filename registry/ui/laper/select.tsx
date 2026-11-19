import { Select as BaseSelect } from '@base-ui/react/select'

import type { SelectProps as ContractProps } from '../contract/select'
import { PILL_BUTTON } from './button'
import { CheckIcon, ChevronDownIcon } from './icons'
import { FIELD_INPUT } from './input'
import { OPTION, OPTION_CHECK, OPTION_LIST, POPUP_CARD, POPUP_LAYER, POPUP_OFFSET, TURNING } from './popup'
import { Spinner } from './spinner'

/**
 * A field select, by its size: in a form, as wide as its column and as tall as the fields
 * around it; small, the 28px select in Laper's display settings, its words 12px (D10).
 * Laper's select (WN) rests on a fainter edge than its inputs; the field recipe lights it
 * under the pointer and the keys.
 */
const FIELD_TRIGGERS = {
  md: `${FIELD_INPUT} gap-2 border-line-soft`,
  sm: 'field h-7 w-full gap-2 rounded-xl border-line-soft px-3 text-caption text-ink',
}

/** The other triggers, each of the one size. */
const SELECT_TRIGGERS = {
  /** In a page's header, as wide as its label and drawn as the pill buttons there are, held darker while open. */
  pill: `${PILL_BUTTON} data-popup-open:bg-selected`,
  /**
   * In a row of small controls, beside its name: Laper's dropdown select as its pagination
   * sizes it (h-8 w-20), a field a step shorter and as wide as the few characters it holds.
   */
  compact: 'field h-8 w-20 gap-2 rounded-xl px-3 text-body',
}

/**
 * The chevron: Laper's select draws it 16px in the ink at half strength, still; the pill's is
 * its dropdown select's, 14px and grey, turning; the compact one's is its paging control's
 * page-size select's, 14px in the ink, turning.
 */
const SELECT_CHEVRONS = {
  field: 'flex opacity-50',
  pill: `flex text-ink-3 ${TURNING}`,
  compact: `flex text-ink ${TURNING}`,
}

/** The contract's Select, with what only Laper's takes. */
export type SelectProps<Value extends string | null = string> = ContractProps<Value> & {
  /** `field` (FIELD_TRIGGERS) unless given; a `pill` or a `compact` select has the one size, its own. */
  variant?: keyof typeof SELECT_CHEVRONS | undefined
  /** Keeps the chosen option visible with a spinner in place of the chevron. */
  loading?: boolean | undefined
}

/**
 * A choice from a short list: a trigger and, under it, a popup that is at least as wide as
 * the trigger. Space, Enter and the arrow keys open it, as Laper's do. As Laper's select, the
 * option reached lies on the hover grey (its accent), and the popup is gone at once on closing.
 */
export function Select<Value extends string | null = string>(props: SelectProps<Value>) {
  const {
    variant = 'field',
    size = 'md',
    options,
    value,
    defaultValue,
    onValueChange,
    disabled = false,
    loading = false,
    placeholder,
    name,
    className = '',
  } = props
  return (
    <BaseSelect.Root<Value>
      items={options}
      value={value}
      defaultValue={defaultValue}
      // Base UI reports null only for an option whose value is null, so what it reports is a Value.
      onValueChange={(next) => onValueChange?.(next as Value)}
      name={name}
      disabled={disabled || loading}
    >
      <BaseSelect.Trigger
        aria-label={props['aria-label']}
        aria-busy={loading}
        className={`group flex cursor-default items-center justify-between text-left text-ink select-none ${variant === 'field' ? FIELD_TRIGGERS[size] : SELECT_TRIGGERS[variant]} ${loading ? '' : 'data-disabled:cursor-not-allowed data-disabled:opacity-60'} ${className}`}
      >
        <BaseSelect.Value placeholder={placeholder} className="min-w-0 truncate data-placeholder:text-ink-2" />
        {loading ? (
          <span className="flex shrink-0 text-ink-3">
            <Spinner />
          </span>
        ) : (
          <BaseSelect.Icon className={`shrink-0 ${SELECT_CHEVRONS[variant]}`}>
            <ChevronDownIcon className={variant === 'field' ? 'size-4' : 'size-3.5'} />
          </BaseSelect.Icon>
        )}
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={POPUP_OFFSET} alignItemWithTrigger={false} className={POPUP_LAYER}>
          <BaseSelect.Popup className={`${POPUP_CARD} min-w-(--anchor-width) data-ending-style:duration-0`}>
            <BaseSelect.List className={OPTION_LIST}>
              {options.map((option) => (
                <BaseSelect.Item
                  key={String(option.value)}
                  value={option.value}
                  disabled={option.disabled}
                  className={`popup-item-hover ${OPTION}`}
                >
                  <BaseSelect.ItemText className="min-w-0 truncate">{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className={OPTION_CHECK}>
                    <CheckIcon className="size-4" />
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  )
}

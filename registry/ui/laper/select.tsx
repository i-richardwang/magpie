import { Select as BaseSelect } from '@base-ui/react/select'

import type { SelectProps as ContractProps, SelectValue } from '../contract/select'
import { selectKey } from '../contract/select'
import { PILL_BUTTON } from './button'
import { CheckIcon, ChevronDownIcon } from './icons'
import { FIELD_INPUT } from './input'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET, TURNING } from './popup'
import { Spinner } from './spinner'
import { Truncate, TruncateTrigger } from './truncate'

/**
 * A field select, by its size: in a form, as wide as its column and as tall as the fields
 * around it; small, the 28px select in Laper's display settings, its words 12px (D10).
 * Laper's select (WN) rests on a fainter edge than its inputs; the field recipe lights it
 * under the pointer and the keys.
 */
export const FIELD_TRIGGERS = {
  md: `${FIELD_INPUT} gap-2 border-line-soft`,
  sm: 'field own:h-7 own:w-full gap-2 rounded-xl border-line-soft px-3 text-caption text-ink',
}

/** The other triggers, each of the one size. */
const SELECT_TRIGGERS = {
  /** In a page's header, as wide as its label and drawn as the pill buttons there are, held darker while open. */
  pill: PILL_BUTTON,
  /**
   * In a row of small controls, beside its name: Laper's dropdown select as its pagination
   * sizes it (h-8 w-20), a field a step shorter and as wide as the few characters it holds.
   */
  compact: 'field own:h-8 own:w-20 gap-2 rounded-xl px-3 text-body',
}

/**
 * The chevron: Laper's select draws it 16px in the ink at half strength, still; the pill's is
 * its dropdown select's, 14px and grey, turning; the compact one's is its paging control's
 * page-size select's, 14px in the ink, turning. A spinner in its place turns at its size.
 */
const SELECT_CHEVRONS = {
  field: { look: 'flex opacity-50', icon: 'size-4', spinner: 'md' },
  pill: { look: `flex text-ink-3 ${TURNING}`, icon: 'size-3.5', spinner: 'sm' },
  compact: { look: `flex text-ink ${TURNING}`, icon: 'size-3.5', spinner: 'sm' },
} as const

type SelectVariant = keyof typeof SELECT_CHEVRONS

/** The list of options in the card, scrolling past 320px or the room the window leaves. */
const OPTION_LIST = 'max-h-[min(var(--available-height),20rem)] scroll-py-1.5 overflow-y-auto'

/**
 * An option's row, lit in the hover grey (popup-item-hover), clear on its right of the check
 * that marks the chosen one (OPTION_CHECK).
 */
const OPTION = 'popup-item-hover relative flex items-center py-2 pr-8 pl-2'
const OPTION_CHECK = 'absolute right-2 flex text-ink'

/**
 * A trigger drawn as `look` (a select's, or a combobox's field), its value from the start and
 * its chevron at its end, faded under the not-allowed cursor while disabled. Busy saving a
 * choice (`aria-busy`), a field fades as the field utility fades one, and a pill keeps its
 * strength.
 */
export const triggerClass = (look: string) =>
  `group flex cursor-default items-center justify-between text-left text-ink select-none data-disabled:cursor-not-allowed data-disabled:opacity-60 ${look}`

/**
 * What ends a trigger: its chevron, in the part that holds it (`icon`: a Select's or a
 * Combobox's Icon), or a spinner at its size in its place while `loading`.
 */
export function TriggerEnd(props: {
  variant: SelectVariant
  loading: boolean
  icon: React.ComponentType<{ className?: string; children: React.ReactNode }>
}) {
  const { variant, icon: Icon } = props
  const chevron = SELECT_CHEVRONS[variant]
  if (props.loading)
    return (
      <span className="flex shrink-0 text-ink-3">
        <Spinner size={chevron.spinner} />
      </span>
    )
  return (
    <Icon className={`shrink-0 ${chevron.look}`}>
      <ChevronDownIcon className={chevron.icon} />
    </Icon>
  )
}

/** The contract's Select, with what only Laper's takes. */
export type SelectProps<Value extends SelectValue = string> = ContractProps<Value> & {
  /** `field` (FIELD_TRIGGERS) unless given; a `pill` or a `compact` select has the one size, its own. */
  variant?: SelectVariant | undefined
  /**
   * While a choice is saved: the chosen option stays, with a spinner in place of the chevron,
   * and no other can be chosen; the trigger keeps the focus, busy, as a loading Button does.
   */
  loading?: boolean | undefined
}

/**
 * A choice from a short list: a trigger and, under it, a popup that is at least as wide as
 * the trigger. Space, Enter and the arrow keys open it, as Laper's do. As Laper's select, the
 * option reached lies on the hover grey (its accent), and the popup is gone at once on closing.
 */
export function Select<Value extends SelectValue = string>(props: SelectProps<Value>) {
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
      disabled={disabled}
      readOnly={loading}
    >
      <TruncateTrigger>
        <BaseSelect.Trigger
          aria-label={props['aria-label']}
          aria-busy={loading || undefined}
          className={`${triggerClass(variant === 'field' ? FIELD_TRIGGERS[size] : SELECT_TRIGGERS[variant])} ${className}`}
        >
          <Truncate>
            <BaseSelect.Value placeholder={placeholder} className="data-placeholder:text-ink-2" />
          </Truncate>
          <TriggerEnd variant={variant} loading={loading} icon={BaseSelect.Icon} />
        </BaseSelect.Trigger>
      </TruncateTrigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={POPUP_OFFSET} alignItemWithTrigger={false} className={POPUP_LAYER}>
          <BaseSelect.Popup className={`${POPUP_CARD} min-w-(--anchor-width) data-ending-style:duration-0`}>
            <BaseSelect.List className={OPTION_LIST}>
              {options.map((option) => (
                <BaseSelect.Item
                  key={selectKey(option.value)}
                  value={option.value}
                  disabled={option.disabled}
                  className={OPTION}
                >
                  <BaseSelect.ItemText className="min-w-0 wrap-anywhere">{option.label}</BaseSelect.ItemText>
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

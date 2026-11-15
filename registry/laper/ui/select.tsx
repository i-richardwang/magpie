import { Select as BaseSelect } from '@base-ui/react/select'
import { useState } from 'react'

import { PILL_BUTTON } from './button'
import { CheckIcon, ChevronDownIcon } from './icons'
import { FIELD_INPUT } from './input'
import { OPTION, OPTION_CHECK, OPTION_LIST, POPUP_CARD, POPUP_LAYER, POPUP_OFFSET, TURNING } from './popup'
import { Spinner } from './spinner'

type SelectOption<T> = { value: T; label: string }

const SELECT_TRIGGERS = {
  /**
   * In a form, as wide as its column, like the fields around it. Laper's select (WN) rests on
   * a fainter edge than its inputs; the field recipe lights it under the pointer and the keys.
   */
  field: `${FIELD_INPUT} gap-2 border-line-soft`,
  /** In a page's header, as wide as its label and drawn as the pill buttons there are, held darker while open. */
  pill: `${PILL_BUTTON} data-popup-open:bg-selected`,
  /**
   * In a row of small controls, beside its name: Laper's dropdown select as its pagination
   * sizes it (h-8 w-20), a field a step shorter and as wide as the few characters it holds.
   */
  compact: 'field h-8 w-20 gap-2 rounded-xl px-3 text-body',
}

/**
 * The chevron: Laper's select draws it 16px in the ink at half strength, still; the pill's and
 * the compact one's are its dropdown select's, 14px and grey, turning.
 */
const SELECT_CHEVRONS = {
  field: 'flex opacity-50',
  pill: `flex text-ink-3 ${TURNING}`,
  compact: `flex text-ink-2 ${TURNING}`,
}

/**
 * A choice from a short list: a trigger and, under it, a popup that is at least as
 * wide as the trigger. null is a fine value, for an option that stands for none. Space, Enter
 * and the arrow keys open it, as Laper's do.
 */
export function Select<T extends string | null>(props: {
  'aria-label'?: string
  variant?: keyof typeof SELECT_TRIGGERS
  options: Array<SelectOption<T>>
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  disabled?: boolean
  /** Keeps the chosen option visible with a spinner in place of the chevron. */
  loading?: boolean
}) {
  const { variant = 'field', options, value, defaultValue, onValueChange, disabled = false, loading = false } = props
  // Open is held here only so Enter can open it too: Base UI's trigger answers Space and the arrows alone.
  const [open, setOpen] = useState(false)
  return (
    <BaseSelect.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next) => onValueChange?.(next as T)}
      open={open}
      onOpenChange={setOpen}
      disabled={disabled || loading}
    >
      <BaseSelect.Trigger
        aria-label={props['aria-label']}
        aria-busy={loading}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || open) return
          event.preventDefault()
          setOpen(true)
        }}
        className={`group flex cursor-default items-center justify-between text-left text-ink select-none ${SELECT_TRIGGERS[variant]} ${loading ? '' : 'data-disabled:cursor-not-allowed data-disabled:opacity-60'}`}
      >
        <BaseSelect.Value className="min-w-0 truncate" />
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
          <BaseSelect.Popup className={`${POPUP_CARD} min-w-(--anchor-width)`}>
            <BaseSelect.List className={OPTION_LIST}>
              {options.map((option) => (
                <BaseSelect.Item key={String(option.value)} value={option.value} className={OPTION}>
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

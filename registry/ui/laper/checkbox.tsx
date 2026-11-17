import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group'
import { useId } from 'react'

import type { CheckboxGroupProps, CheckboxProps } from '../contract/checkbox'
import { CheckIcon, Icon } from './icons'

/**
 * A box to tick, in the cards Laper chooses several things with (its option rows, the
 * option-row recipe): with words, a card holding them and the mark at its end, glowing once
 * ticked; without, the mark alone. Laper ticks them with the radio's round mark; here it is
 * made square (rounded 4px) with a tick, or a dash while mixed, so a box is told from a radio
 * (D46). A label holds the card, so a press anywhere on it ticks the box, and the words name it
 * outright, even inside a field or a group whose own label names the whole.
 */
export function Checkbox(props: CheckboxProps) {
  const { children, ...rest } = props
  const textId = useId()
  const labelled = children !== undefined && children !== null && children !== false
  const mark = (
    <BaseCheckbox.Root
      aria-labelledby={labelled ? textId : undefined}
      {...rest}
      className={`option-mark rounded-sm${labelled ? '' : ' data-disabled:opacity-60'}`}
    >
      <BaseCheckbox.Indicator
        className="flex"
        render={(indicator, { indeterminate }) => (
          <span {...indicator}>
            {indeterminate ? (
              <Icon className="size-3.5">
                <path d="M6 12h12" />
              </Icon>
            ) : (
              <CheckIcon className="size-3.5" />
            )}
          </span>
        )}
      />
    </BaseCheckbox.Root>
  )
  if (!labelled) return mark
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the mark inside is the control, named by the words through aria-labelledby
    <label className="option-row">
      <span id={textId} className="min-w-0 flex-1 truncate">
        {children}
      </span>
      {mark}
    </label>
  )
}

/** Holds which boxes inside are ticked; how they are laid out is the caller's. */
export function CheckboxGroup(props: CheckboxGroupProps) {
  return <BaseCheckboxGroup {...props} />
}

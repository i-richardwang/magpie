import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group'

import type { CheckboxGroupProps, CheckboxProps } from '../contract/checkbox'
import { useLabelledByChildren } from '../contract/content'

/**
 * A box to tick, in the cards Laper chooses several things with (its export dialog's content
 * to export: the option-row recipe): with words, a card holding them and the mark at its end,
 * glowing once ticked; without, the mark alone. The mark is the radio's, as Laper's multiple
 * choice uses it (option-mark): a white 6px dot on the brand once ticked, a short white dash
 * while mixed, the card not glowing then (D46). A label holds the card, so a press anywhere on
 * it ticks the box, and the words name it outright, even inside a field or a group whose own
 * label names the whole. In a frame of rows (a row of a card, a table's cell: docs/contract.md,
 * Frames) a card would be a frame in a frame, so there it is the mark alone before its words.
 */
export function Checkbox(props: CheckboxProps) {
  const { children, ...rest } = props
  const { labelled, control, words } = useLabelledByChildren(children)
  const mark = (
    <BaseCheckbox.Root {...control} {...rest} className="option-mark">
      <BaseCheckbox.Indicator
        className="flex"
        render={(indicator, { indeterminate }) => (
          <span {...indicator}>
            <span className={`rounded-full bg-tick ${indeterminate ? 'h-0.5 w-2' : 'size-1.5'}`} />
          </span>
        )}
      />
    </BaseCheckbox.Root>
  )
  if (!labelled) return mark
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the mark inside is the control, named by the words through aria-labelledby
    <label className="option-row">
      <span {...words} className="min-w-0 flex-1 wrap-break-word">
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

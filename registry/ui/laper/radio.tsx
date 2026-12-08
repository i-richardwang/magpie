import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'

import { useLabelledByChildren } from '../contract/content'
import type { RadioGroupProps, RadioProps } from '../contract/radio'

/** Holds which radio inside is chosen; how they are laid out is the caller's. */
export function RadioGroup<Value>(props: RadioGroupProps<Value>) {
  return <BaseRadioGroup<Value> {...props} />
}

/**
 * One choice of several, as Laper's option rows are (its export dialog's file formats): with
 * words, a card holding them and, at its end, the round mark, the card glowing once chosen (the
 * option-row recipe); without, the mark alone. The mark is Laper's (option-mark): a white 6px
 * dot on the brand when chosen. A label holds the card, so a press anywhere on it chooses, and
 * the words name the radio outright, even inside a field whose own label names the group. In a
 * frame of rows (a row of a card, a table's cell: docs/contract.md, Frames) a card would be a
 * frame in a frame, so there it is the mark alone before its words.
 */
export function Radio<Value>(props: RadioProps<Value>) {
  const { children, ...rest } = props
  const { labelled, control, words } = useLabelledByChildren(children)
  const mark = (
    <BaseRadio.Root<Value> {...control} {...rest} className="option-mark">
      <BaseRadio.Indicator className="size-1.5 rounded-full bg-tick" />
    </BaseRadio.Root>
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

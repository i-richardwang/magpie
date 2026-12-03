import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { clsx } from 'clsx'

import { useLabelledByChildren } from '../contract/content'
import type { RadioGroupProps, RadioProps } from '../contract/radio'

// One choice of several, drawn by styles/wren/components/choice.css and radio.css: a small
// circle edged as a checkbox is, filled in the primary colour with a dot when chosen. With
// words beside it, a label holds the two, so a press on either chooses it, and the words name
// it outright, even inside a field whose own label names the group.

/**
 * Holds which radio inside is chosen; how they are laid out is the caller's. Its class draws
 * nothing: it says what heads a row it stands in (choice.css).
 */
export function RadioGroup<Value>(props: RadioGroupProps<Value>) {
  return <BaseRadioGroup<Value> {...props} className={clsx('wren-choice-group', props.className)} />
}

export function Radio<Value>(props: RadioProps<Value>) {
  const { children, ...rest } = props
  const { labelled, control, words } = useLabelledByChildren(children)
  const circle = (
    <BaseRadio.Root<Value> {...control} {...rest} className="wren-choice-control wren-radio">
      <BaseRadio.Indicator className="wren-radio-indicator" />
    </BaseRadio.Root>
  )
  if (!labelled) return circle
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the circle inside is the control, named by the words through aria-labelledby
    <label className="wren-choice-label">
      {circle}
      <span {...words} className="wren-choice-text">
        {children}
      </span>
    </label>
  )
}

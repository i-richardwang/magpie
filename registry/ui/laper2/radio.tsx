import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'

import { useLabelledByChildren } from '../contract/content'
import type { RadioGroupProps, RadioProps } from '../contract/radio'

// One choice of several, drawn by styles/laper2/parts/choice.css and radio.css: Laper's round
// selection mark, a sunken grey well turning green as a white thumb grows in it. With words
// beside it, a label holds the two, so a press on either chooses it, and the words name it
// outright, even inside a field whose own label names the group.

/** Holds which radio inside is chosen; how they are laid out is the caller's. */
export function RadioGroup<Value>(props: RadioGroupProps<Value>) {
  return <BaseRadioGroup<Value> {...props} />
}

export function Radio<Value>(props: RadioProps<Value>) {
  const { children, ...rest } = props
  const { labelled, control, words } = useLabelledByChildren(children)
  const circle = (
    <BaseRadio.Root<Value> {...control} {...rest} className="laper2-choice-control laper2-radio">
      <BaseRadio.Indicator keepMounted className="laper2-radio-indicator" />
    </BaseRadio.Root>
  )
  if (!labelled) return circle
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the circle inside is the control, named by the words through aria-labelledby
    <label className="laper2-choice-label">
      {circle}
      <span {...words} className="laper2-choice-text">
        {children}
      </span>
    </label>
  )
}

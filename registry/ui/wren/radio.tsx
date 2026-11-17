import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { useId } from 'react'

import type { RadioGroupProps, RadioProps } from '../contract/radio'

// One choice of several, drawn by styles/wren/components/radio.css: a small circle edged as a
// checkbox is, filled in the primary colour with a dot when chosen. With words beside it, a
// label holds the two, so a press on either chooses it, and the words name it outright, even
// inside a field whose own label names the group.

/** Holds which radio inside is chosen; how they are laid out is the caller's. */
export function RadioGroup<Value>(props: RadioGroupProps<Value>) {
  return <BaseRadioGroup<Value> {...props} />
}

export function Radio<Value>(props: RadioProps<Value>) {
  const { children, ...rest } = props
  const textId = useId()
  const labelled = children !== undefined && children !== null && children !== false
  const circle = (
    <BaseRadio.Root<Value> aria-labelledby={labelled ? textId : undefined} {...rest} className="wren-radio">
      <BaseRadio.Indicator className="wren-radio-indicator" />
    </BaseRadio.Root>
  )
  if (!labelled) return circle
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the circle inside is the control, named by the words through aria-labelledby
    <label className="wren-radio-label">
      {circle}
      <span id={textId} className="wren-radio-text">
        {children}
      </span>
    </label>
  )
}

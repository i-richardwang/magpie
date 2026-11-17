import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { useId } from 'react'

import type { RadioGroupProps, RadioProps } from '../contract/radio'

/** Holds which radio inside is chosen; how they are laid out is the caller's. */
export function RadioGroup<Value>(props: RadioGroupProps<Value>) {
  return <BaseRadioGroup<Value> {...props} />
}

/**
 * One choice of several, drawn in the language of Laper's switch, which Laper's app has no
 * radio beside: a round bright well with a hairline edge, filled brand green and edged a shade
 * darker when chosen, a dot on it in the ink laid on the brand. With words beside it, a label
 * holds the two, so a press on either chooses it, and the words name it outright, even inside
 * a field whose own label names the group.
 */
export function Radio<Value>(props: RadioProps<Value>) {
  const { children, ...rest } = props
  const textId = useId()
  const labelled = children !== undefined && children !== null && children !== false
  const circle = (
    <BaseRadio.Root<Value>
      aria-labelledby={labelled ? textId : undefined}
      {...rest}
      className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-input ring ring-line transition-colors duration-(--duration-fast) ease-out data-checked:bg-brand data-checked:ring-brand-edge data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:not-data-checked:ring-danger"
    >
      <BaseRadio.Indicator className="size-1.5 rounded-full bg-brand-ink" />
    </BaseRadio.Root>
  )
  if (!labelled) return circle
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the circle inside is the control, named by the words through aria-labelledby
    <label className="inline-flex cursor-pointer items-center gap-2 text-caption text-ink select-none has-data-disabled:cursor-not-allowed has-data-disabled:text-ink-3">
      {circle}
      <span id={textId}>{children}</span>
    </label>
  )
}

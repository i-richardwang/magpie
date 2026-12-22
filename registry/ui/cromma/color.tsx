import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { clsx } from 'clsx'

import type { ColorPickerProps, SwatchProps } from '../contract/color'
import { Tooltip } from './tooltip'

// Colours, drawn by styles/cromma/components/color.css: the mark beside a name, as the usage page
// marks its models, and the circles a colour is chosen from, each named in a tooltip.

/** The colour something is drawn in, as a dot before its name. */
export function Swatch({ color, size = 'sm' }: SwatchProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx('cromma-swatch', size === 'md' && 'cromma-swatch-md')}
      style={{ backgroundColor: color }}
    />
  )
}

/** One of a palette's colours, all of them seen at once, the chosen one ringed. */
export function ColorPicker<Value extends string>(props: ColorPickerProps<Value>) {
  const { 'aria-label': label, options, value, onValueChange } = props
  return (
    <RadioGroup<Value> aria-label={label} value={value} onValueChange={onValueChange} className="cromma-color-picker">
      {options.map((option) => (
        <Tooltip key={option.value} content={option.label}>
          <Radio.Root<Value> value={option.value} aria-label={option.label} className="cromma-color-option">
            <span className="cromma-color-dot" style={{ backgroundColor: option.color }} />
          </Radio.Root>
        </Tooltip>
      ))}
    </RadioGroup>
  )
}

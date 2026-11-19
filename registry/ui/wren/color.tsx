import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { clsx } from 'clsx'
import { Check } from 'lucide-react'

import type { ColorPickerProps, SwatchProps } from '../contract/color'
import { Tooltip } from './tooltip'

// Colours, drawn by styles/wren/components/color.css: a swatch beside a name, and the row of
// swatches a colour is chosen from, each named in a tooltip.

/** The colour something is drawn in, as a small round dot beside its name. */
export function Swatch(props: SwatchProps) {
  const { color, size = 'sm' } = props
  return (
    <span
      aria-hidden="true"
      className={clsx('wren-swatch', size === 'md' && 'wren-swatch-md')}
      style={{ '--wren-swatch': color } as React.CSSProperties}
    />
  )
}

/** One of a palette's colours chosen from a row of swatches, the chosen one ticked. */
export function ColorPicker<Value extends string>(props: ColorPickerProps<Value>) {
  const { 'aria-label': label, options, value, onValueChange } = props
  return (
    <RadioGroup<Value> aria-label={label} value={value} onValueChange={onValueChange} className="wren-color-picker">
      {options.map((option) => (
        <Tooltip key={option.value} content={option.label}>
          <Radio.Root<Value>
            value={option.value}
            aria-label={option.label}
            className="wren-color-option"
            style={{ '--wren-swatch': option.color } as React.CSSProperties}
          >
            <Radio.Indicator className="wren-color-check">
              <Check />
            </Radio.Indicator>
          </Radio.Root>
        </Tooltip>
      ))}
    </RadioGroup>
  )
}

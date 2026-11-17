import { Input as BaseInput } from '@base-ui/react/input'
import { NumberField } from '@base-ui/react/number-field'

import type { InputProps } from '../contract/input'

/**
 * What is typed into, and the select and search drawn as one: edged in red once its field
 * finds it wrong, faded while disabled (the field utility).
 */
export const FIELD_INPUT = 'field h-9 w-full rounded-xl px-3 text-body text-ink placeholder:text-ink-2'

/** A line of text, labelled by the SettingRow or Field it is in. */
export function Input(props: InputProps) {
  const { className = '', ...rest } = props
  return <BaseInput {...rest} className={`${FIELD_INPUT} ${className}`} />
}

/**
 * A number within a range, whole unless `decimals` allows places after the point, with its
 * unit set inside the field on the right. Arrow keys step it by one, or by its smallest
 * place; a value typed past either end is brought back to it on leaving.
 */
export function NumberInput(props: {
  value: number | null
  onValueChange: (value: number | null) => void
  min?: number
  max?: number
  unit?: string
  required?: boolean
  /** How many places after the point it takes; none unless said. */
  decimals?: number
}) {
  const { value, onValueChange, min, max, unit, required, decimals = 0 } = props
  return (
    <NumberField.Root
      value={value}
      onValueChange={onValueChange}
      min={min}
      max={max}
      required={required}
      step={decimals === 0 ? 1 : 10 ** -decimals}
      format={{ maximumFractionDigits: decimals, useGrouping: false }}
    >
      <NumberField.Group className="relative">
        <NumberField.Input className={`${FIELD_INPUT} tabular-nums ${unit ? 'pr-12' : ''}`} />
        {unit && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-caption text-ink-2">
            {unit}
          </span>
        )}
      </NumberField.Group>
    </NumberField.Root>
  )
}

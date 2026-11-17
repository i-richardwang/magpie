import { NumberField as BaseNumberField } from '@base-ui/react/number-field'

import { useLabels } from '../contract/labels'
import type { NumberFieldProps as ContractProps } from '../contract/number-field'
import { splitNumberFieldProps } from '../contract/number-field'
import { FIELD_INPUT } from './input'

/** The contract's NumberField, with its unit set inside the field. */
export type NumberFieldProps = ContractProps & {
  /** What the number counts, set inside the field on the right: `GB`, `days`. */
  unit?: string
}

/**
 * A number within a range, in the field's well, its figures of one width, with its unit set
 * inside the field on the right. It is written without thousands set apart unless its
 * `format` says otherwise, as Laper's are.
 */
export function NumberField(props: NumberFieldProps) {
  const { input, root } = splitNumberFieldProps(props)
  const { unit, format, ...rest } = root
  const labels = useLabels()
  return (
    <BaseNumberField.Root {...rest} format={{ useGrouping: false, ...format }}>
      <BaseNumberField.Group className="relative">
        <BaseNumberField.Input
          {...input}
          aria-roledescription={labels.numberField}
          className={`${FIELD_INPUT} tabular-nums ${unit ? 'pr-12' : ''}`}
        />
        {unit && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-caption text-ink-2">
            {unit}
          </span>
        )}
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  )
}

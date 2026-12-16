import { NumberField as BaseNumberField } from '@base-ui/react/number-field'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { NumberFieldProps as ContractProps } from '../contract/number-field'
import { useNumberFieldProps } from '../contract/number-field'
import { InputStack } from './input'

// A number typed or stepped, as Laper's NumberStepper, drawn by styles/laper2/components/
// number-field.css: the number centred in a box drawn in the input's shell (styles/laper2/parts/
// input.css), between a step down on its left and a step up on its right, each a key of its
// own. The steps answer the pointer; the keyboard steps from the box with the arrow keys, as
// Base UI has it.

/** The contract's NumberField, with its unit set inside the box. */
export type NumberFieldProps = ContractProps & {
  /** What the number counts, set inside the box at its end: `GB`, `days`. */
  unit?: string | undefined
}

export function NumberField(props: NumberFieldProps) {
  const { input, root } = useNumberFieldProps(props)
  const { unit, ...rest } = root
  const labels = useLabels()
  return (
    <BaseNumberField.Root {...rest}>
      <BaseNumberField.Group className="laper2-number-field">
        <BaseNumberField.Decrement aria-label={labels.decrease} className="laper2-number-field-step">
          <ChevronLeft aria-hidden="true" />
        </BaseNumberField.Decrement>
        <span className="laper2-input laper2-number-field-box">
          <InputStack placeholder={input.placeholder}>
            <BaseNumberField.Input {...input} className="laper2-input-control laper2-number-field-control" />
          </InputStack>
          {unit && <span className="laper2-number-field-unit">{unit}</span>}
        </span>
        <BaseNumberField.Increment aria-label={labels.increase} className="laper2-number-field-step">
          <ChevronRight aria-hidden="true" />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  )
}

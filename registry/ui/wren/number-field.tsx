import { NumberField as BaseNumberField } from '@base-ui/react/number-field'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { NumberFieldProps as ContractProps } from '../contract/number-field'
import { splitNumberFieldProps } from '../contract/number-field'
import type { InputSize } from './input'
import { inputShell } from './input'

// A number typed or stepped, drawn in the input's shell (styles/wren/components/input.css) with
// styles/wren/components/number-field.css: the number set in figures of one width, and at the
// shell's end a step up over a step down, split from it by a hairline. The steps answer the
// pointer only; the keyboard steps with the arrow keys, as Base UI has it.

/** The contract's NumberField, in the input's three sizes. */
export type NumberFieldProps = ContractProps & {
  /** `md` unless given. */
  size?: InputSize
}

export function NumberField(props: NumberFieldProps) {
  const { input, root } = splitNumberFieldProps(props)
  const { size = 'md', ...rest } = root
  const labels = useLabels()
  return (
    <BaseNumberField.Root {...rest}>
      <BaseNumberField.Group className={inputShell(size)}>
        <BaseNumberField.Input
          {...input}
          aria-roledescription={labels.numberField}
          className="wren-input-control wren-number-field-control"
        />
        <span className="wren-number-field-steps">
          <BaseNumberField.Increment aria-label={labels.increase} className="wren-number-field-step">
            <ChevronUp aria-hidden="true" size={12} />
          </BaseNumberField.Increment>
          <BaseNumberField.Decrement aria-label={labels.decrease} className="wren-number-field-step">
            <ChevronDown aria-hidden="true" size={12} />
          </BaseNumberField.Decrement>
        </span>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  )
}

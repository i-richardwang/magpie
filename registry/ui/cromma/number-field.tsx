import { NumberField as BaseNumberField } from '@base-ui/react/number-field'
import { clsx } from 'clsx'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { NumberFieldProps } from '../contract/number-field'
import { useNumberFieldProps } from '../contract/number-field'
import { InputStack } from './input'

// A number typed or stepped, drawn by styles/cromma/components/number-field.css as the stepper of
// CrommaCode's type sizes: the figure between a round key that takes a step down and one that takes
// a step up. The keys answer the pointer; the keyboard steps from the figure with the arrow keys,
// as Base UI has it.

export function NumberField(props: NumberFieldProps) {
  const { input, root } = useNumberFieldProps(props)
  const labels = useLabels()
  // Whether the figure has the caret from a press on a key beside it, and no key pressed since.
  const [stepped, setStepped] = useState(false)
  return (
    <BaseNumberField.Root {...root} className={clsx('cromma-number-field', root.className)}>
      <BaseNumberField.Group
        data-stepped={stepped || undefined}
        className="cromma-number-field-row"
        onPointerDown={({ target, currentTarget }) => {
          const onKey = target instanceof Element && target.closest('button') !== null
          setStepped(onKey && currentTarget.contains(document.activeElement))
        }}
        onKeyDownCapture={() => setStepped(false)}
        onBlur={() => setStepped(false)}
      >
        <BaseNumberField.Decrement aria-label={labels.decrease} className="cromma-number-field-step">
          −
        </BaseNumberField.Decrement>
        <span className="cromma-input cromma-number-field-box">
          <InputStack placeholder={input.placeholder}>
            <BaseNumberField.Input {...input} className="cromma-input-control cromma-number-field-control" />
          </InputStack>
        </span>
        <BaseNumberField.Increment aria-label={labels.increase} className="cromma-number-field-step">
          +
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  )
}

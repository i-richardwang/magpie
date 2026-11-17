import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group'
import { Check, Minus } from 'lucide-react'
import { useId } from 'react'

import type { CheckboxGroupProps, CheckboxProps } from '../contract/checkbox'

// A box to tick, drawn by styles/wren/components/checkbox.css: a small square edged in the
// strongest fill, filled in the primary colour with a tick, or a dash while it is mixed. With
// words beside it, a label holds the two, so a press on either ticks the box, and the words
// name it outright, even inside a field or a group whose own label names the whole.

const MARK = { size: 12, strokeWidth: 3, 'aria-hidden': true }

export function Checkbox(props: CheckboxProps) {
  const { children, ...rest } = props
  const textId = useId()
  const labelled = children !== undefined && children !== null && children !== false
  const box = (
    <BaseCheckbox.Root aria-labelledby={labelled ? textId : undefined} {...rest} className="wren-checkbox">
      <BaseCheckbox.Indicator
        className="wren-checkbox-indicator"
        render={(indicator, { indeterminate }) => (
          <span {...indicator}>{indeterminate ? <Minus {...MARK} /> : <Check {...MARK} />}</span>
        )}
      />
    </BaseCheckbox.Root>
  )
  if (!labelled) return box
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the box inside is the control, named by the words through aria-labelledby
    <label className="wren-checkbox-label">
      {box}
      <span id={textId} className="wren-checkbox-text">
        {children}
      </span>
    </label>
  )
}

/** Holds which boxes inside are ticked; how they are laid out is the caller's. */
export function CheckboxGroup(props: CheckboxGroupProps) {
  return <BaseCheckboxGroup {...props} />
}

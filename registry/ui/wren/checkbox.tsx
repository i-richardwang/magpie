import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group'
import { clsx } from 'clsx'
import { Check, Minus } from 'lucide-react'

import type { CheckboxGroupProps, CheckboxProps } from '../contract/checkbox'
import { useLabelledByChildren } from '../contract/content'

// A box to tick, drawn by styles/wren/components/choice.css and checkbox.css: a small square
// edged in the fainter line, filled in the primary colour with a tick, or a dash while it is
// mixed. With words beside it, a label holds the two, so a press on either ticks the box, and
// the words name it outright, even inside a field or a group whose own label names the whole.

const MARK = { size: 12, strokeWidth: 3, 'aria-hidden': true }

export function Checkbox(props: CheckboxProps) {
  const { children, ...rest } = props
  const { labelled, control, words } = useLabelledByChildren(children)
  const box = (
    <BaseCheckbox.Root {...control} {...rest} className="wren-choice-control wren-checkbox">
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
    <label className="wren-choice-label">
      {box}
      <span {...words} className="wren-choice-text">
        {children}
      </span>
    </label>
  )
}

/**
 * Holds which boxes inside are ticked; how they are laid out is the caller's. Its class draws
 * nothing: it says what heads a row it stands in (choice.css).
 */
export function CheckboxGroup(props: CheckboxGroupProps) {
  return <BaseCheckboxGroup {...props} className={clsx('wren-choice-group', props.className)} />
}

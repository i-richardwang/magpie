import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group'

import type { CheckboxGroupProps, CheckboxProps } from '../contract/checkbox'
import { useLabelledByChildren } from '../contract/content'
import { TickGlyph } from './glyphs'

// A box to tick, drawn by styles/laper2/parts/choice.css and checkbox.css: Laper's square box, a
// small square on a hairline, filled in the brand with Laper's tick, or with a dash while it is
// mixed. Square, it is told at a glance from a Radio, Laper's round mark. With words beside it,
// a label holds the two as Laper's row does, so a press on either ticks the box and the keyboard's
// ring goes round both, and the words name it outright, even inside a field or a group whose own
// label names the whole.

export function Checkbox(props: CheckboxProps) {
  const { children, ...rest } = props
  const { labelled, control, words } = useLabelledByChildren(children)
  const box = (
    <BaseCheckbox.Root {...control} {...rest} className="laper2-choice-control laper2-checkbox">
      <BaseCheckbox.Indicator
        className="laper2-checkbox-indicator"
        render={(indicator, { indeterminate }) => (
          <span {...indicator}>{indeterminate ? <span className="laper2-checkbox-dash" /> : <TickGlyph />}</span>
        )}
      />
    </BaseCheckbox.Root>
  )
  if (!labelled) return box
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the box inside is the control, named by the words through aria-labelledby
    <label className="laper2-choice-label laper2-checkbox-label">
      {box}
      <span {...words} className="laper2-choice-text">
        {children}
      </span>
    </label>
  )
}

/** Holds which boxes inside are ticked; how they are laid out is the caller's. */
export function CheckboxGroup(props: CheckboxGroupProps) {
  return <BaseCheckboxGroup {...props} />
}

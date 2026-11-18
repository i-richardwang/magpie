import { Field as BaseField } from '@base-ui/react/field'

import type { FieldProps } from '../contract/field'
import { FieldError, fieldRootProps } from '../contract/field'

/**
 * The name of a field. It is not a native <label>: a click focuses the control
 * without pressing it, so a select does not open and a switch does not flip.
 */
export function FieldLabel(props: { className: string; children: React.ReactNode }) {
  return (
    <BaseField.Label nativeLabel={false} render={<div />} className={props.className}>
      {props.children}
    </BaseField.Label>
  )
}

/** A line of help under a label, set snug as Laper's are (leading-snug). */
export const HINT_LINE = 'text-caption leading-snug text-ink-2'
/** What is wrong with a field, in its place under the control. */
export const ERROR_LINE = 'text-caption leading-snug text-ink-danger'

/**
 * The contract's Field, in a form laid out in columns, as the settings modal stacks a field
 * (its row laid out vstack): the label, the line of help 4px under it, and the control 8px
 * under them; what is wrong with the value 4px under the control, as the sign-in form sets its
 * errors (mt-1), the help kept where it is. The error is the caller's while it gives one, and
 * otherwise what the field's own checks find, as the control is left unless the field is told
 * otherwise.
 */
export function Field(props: FieldProps) {
  const { label, hint, className = '', children, ...rest } = props
  return (
    <BaseField.Root {...fieldRootProps(rest)} className={`flex flex-col gap-2 ${className}`}>
      <div className="flex flex-col gap-1">
        <FieldLabel className="text-caption font-medium text-ink">{label}</FieldLabel>
        {hint && <BaseField.Description className={HINT_LINE}>{hint}</BaseField.Description>}
      </div>
      <div className="flex flex-col gap-1">
        {children}
        <FieldError error={props.error} className={ERROR_LINE} />
      </div>
    </BaseField.Root>
  )
}

import { Field as BaseField } from '@base-ui/react/field'
import { clsx } from 'clsx'

import type { FieldProps } from '../contract/field'
import { FieldError, FieldLabel, fieldRootProps } from '../contract/field'

// A labelled control, drawn by styles/laper2/parts/field.css as Laper's settings row stacks one:
// the name with its hint under it, then the control 10px under them, with what is wrong with it
// under that, as Laper's sign-in form says it.

/**
 * The error the caller gives is shown and read out while it stands; without one, the field
 * shows what its own checks find (the browser's constraints, `validate`) as the control is
 * left, unless told to check at another time, or what the form it is in was told about it by
 * its `name`. A press on the label focuses the control without pressing it (FieldLabel).
 */
export function Field(props: FieldProps) {
  const { label, hint, className, children, ...rest } = props
  return (
    <BaseField.Root {...fieldRootProps(rest)} className={clsx('laper2-field', className)}>
      <div className="laper2-field-title">
        <FieldLabel className="laper2-field-label">{label}</FieldLabel>
        {hint && <BaseField.Description className="laper2-field-hint">{hint}</BaseField.Description>}
      </div>
      <div className="laper2-field-control">
        {children}
        <FieldError error={props.error} className="laper2-field-error" />
      </div>
    </BaseField.Root>
  )
}

import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import { clsx } from 'clsx'

import type { FieldProps as ContractProps } from '../contract/field'
import { hasError } from '../contract/field'

// A labelled control, drawn by styles/wren/components/field.css: the label, with its hint
// under it, then the control, with what is wrong with it under that. Stacked unless laid out
// in a row, the label starting it and the control ending it.

const LAYOUTS = {
  vertical: 'wren-field-vertical',
  horizontal: 'wren-field-horizontal',
}

/** The contract's Field, with what only wren's takes. */
export type FieldProps = ContractProps & {
  /** `vertical`, the label over the control, unless given; `horizontal` sets them in a row. */
  layout?: keyof typeof LAYOUTS
  /**
   * Marks the label as asking for a value. The mark is drawn, not read: what makes the
   * control required, to the browser and to assistive technology, is its own `required`.
   */
  required?: boolean
  /** Keeps the label and hint for assistive technology only, for a control its placeholder and icon already name. */
  labelHidden?: boolean
  /**
   * For a group of controls, a checkbox group or a radio group: the field is a fieldset and
   * the label its legend, which names the group rather than one control.
   */
  fieldset?: boolean
}

/**
 * The error the caller gives is shown and read out while it stands; without one, the field
 * shows what its own checks find (the browser's constraints, `validate`) as the control is
 * left, unless told to check at another time, or what the form it is in was told about it by
 * its `name`. The label is not a native <label>: a press on it focuses the control without
 * pressing it, so a select does not open and a switch does not flip.
 */
export function Field(props: FieldProps) {
  const {
    label,
    hint,
    error,
    layout = 'vertical',
    required = false,
    labelHidden = false,
    fieldset = false,
    className,
    children,
    ...rest
  } = props
  const invalid = hasError(error)
  const mark = required && (
    <span aria-hidden="true" className="wren-field-required">
      *
    </span>
  )
  return (
    <BaseField.Root
      validationMode="onBlur"
      {...rest}
      invalid={invalid}
      render={fieldset ? <BaseFieldset.Root /> : undefined}
      className={clsx('wren-field', LAYOUTS[layout], className)}
    >
      <div className={clsx('wren-field-title', labelHidden && 'sr-only')}>
        {fieldset ? (
          <BaseFieldset.Legend className="wren-field-label">
            {mark}
            {label}
          </BaseFieldset.Legend>
        ) : (
          <BaseField.Label nativeLabel={false} render={<div />} className="wren-field-label">
            {mark}
            {label}
          </BaseField.Label>
        )}
        {hint && <BaseField.Description className="wren-field-hint">{hint}</BaseField.Description>}
      </div>
      <div className="wren-field-control">
        {children}
        {invalid ? (
          <BaseField.Error match className="wren-field-error">
            {error}
          </BaseField.Error>
        ) : (
          <BaseField.Error className="wren-field-error" />
        )}
      </div>
    </BaseField.Root>
  )
}

import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import { clsx } from 'clsx'

import { fieldRootProps } from '../contract/field'
import type { FieldGroupProps, SettingRowProps } from '../contract/setting-row'
import { SettingError } from '../contract/setting-row'

// A setting, drawn by styles/wren/components/setting-row.css as a Field laid out in a row
// (field.css): its name with the hint under it at the start, the control at the end in a
// column a third of the row wide and never under 240px, the row 16px in from the card's
// sides and ruled from the one before it. On a phone the name stands over the control, as a
// form lays out every field there.

/**
 * The label is not a native <label>: a press on it focuses the control without pressing it,
 * so a select does not open and a switch does not flip. Every kind of control stands in the
 * one column, whatever its `width`; an inline control given none keeps its own size.
 */
export function SettingRow(props: SettingRowProps) {
  const { label, hint, missing, width, inline = false, children, ...rest } = props
  return (
    <BaseField.Root
      {...fieldRootProps(rest)}
      className={clsx(
        'wren-field wren-field-horizontal wren-ruled-row wren-ruled-row-stacks wren-setting-row',
        inline && width === undefined && 'wren-ruled-row-own',
      )}
    >
      <div className="wren-field-title">
        <BaseField.Label nativeLabel={false} render={<div />} className="wren-field-label">
          {label}
        </BaseField.Label>
        {hint && <BaseField.Description className="wren-field-hint">{hint}</BaseField.Description>}
      </div>
      <div className="wren-field-control wren-ruled-row-end">
        {children}
        <SettingError error={props.error} missing={missing} className="wren-field-error wren-setting-row-error" />
      </div>
    </BaseField.Root>
  )
}

/** Settings saved together, each ruled from the one before it; disabled, every control in it is. */
export function FieldGroup(props: FieldGroupProps) {
  return (
    <BaseFieldset.Root disabled={props.disabled} className="wren-field-group">
      {props.children}
    </BaseFieldset.Root>
  )
}

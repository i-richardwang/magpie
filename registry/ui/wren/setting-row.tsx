import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import { clsx } from 'clsx'

import { FieldLabel, fieldRootProps } from '../contract/field'
import type { FieldGroupProps, SettingRowProps, SettingWidth } from '../contract/setting-row'
import { SettingError } from '../contract/setting-row'

// A setting, drawn by styles/wren/components/setting-row.css as a group of settings' row
// (ruled-row.css) holding a field's words and error (field.css): its name with the hint under
// it at the start, the control at the end in a column a third of the row wide and never under
// 240px, the row 16px in from the card's sides and ruled from the one before it. On a phone the
// name stands over the control, as a form lays out every field there.

/**
 * Whether a row keeps its control at the control's own size at its end, in a SettingRow and a
 * Row alike: an inline control given no width does; any other stands in the column, whatever
 * its `width`.
 */
export const keepsOwnSize = (inline: boolean, width: SettingWidth | undefined) => inline && width === undefined

/**
 * A press on the label focuses the control without pressing it (FieldLabel). Every kind of
 * control stands in the one column, whatever its `width`; an inline control given none keeps
 * its own size.
 */
export function SettingRow(props: SettingRowProps) {
  const { label, hint, missing, width, inline = false, children, ...rest } = props
  return (
    <BaseField.Root
      {...fieldRootProps(rest)}
      className={clsx(
        'wren-ruled-row wren-ruled-row-stacks wren-setting-row',
        keepsOwnSize(inline, width) && 'wren-ruled-row-own',
      )}
    >
      <div className="wren-field-title">
        <FieldLabel className="wren-field-label">{label}</FieldLabel>
        {hint && <BaseField.Description className="wren-field-hint">{hint}</BaseField.Description>}
      </div>
      <div className="wren-ruled-row-end wren-setting-row-control">
        {children}
        <SettingError error={props.error} missing={missing} className="wren-field-error wren-setting-row-error" />
      </div>
    </BaseField.Root>
  )
}

/** Settings saved together, each ruled from the one before it; disabled, every control in it is. */
export function FieldGroup(props: FieldGroupProps) {
  return (
    <BaseFieldset.Root disabled={props.disabled} className="wren-setting-row-group">
      {props.children}
    </BaseFieldset.Root>
  )
}

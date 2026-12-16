import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import { clsx } from 'clsx'

import { FieldLabel, fieldRootProps } from '../contract/field'
import type { FieldGroupProps, SettingRowProps, SettingWidth } from '../contract/setting-row'
import { SettingError } from '../contract/setting-row'

// A setting, as Laper's settings row, drawn by styles/laper2/components/setting-row.css as a
// group of settings' row (ruled-row.css) holding a field's words and error (field.css): its name
// with the hint under it at the start, at most 260px wide, and the control at the end, at the
// width Laper's pages give that kind of control. On a phone the name stands over the control,
// as Laper's stacked row sets it.

/** The width a row gives each kind of control, in a SettingRow and a Row alike (ruled-row.css). */
export const CONTROL_WIDTHS: Record<SettingWidth, string> = {
  input: 'laper2-ruled-row-input',
  select: 'laper2-ruled-row-select',
  segmented: 'laper2-ruled-row-segmented',
}

/**
 * Whether a row keeps its control at the control's own size at its end, in a SettingRow and a
 * Row alike: an inline control given no width does; any other stands at its kind's width.
 */
export const keepsOwnSize = (inline: boolean, width: SettingWidth | undefined) => inline && width === undefined

/** A press on the label focuses the control without pressing it (FieldLabel). */
export function SettingRow(props: SettingRowProps) {
  const { label, hint, missing, width, inline = false, children, ...rest } = props
  return (
    <BaseField.Root
      {...fieldRootProps(rest)}
      className={clsx(
        'laper2-ruled-row laper2-ruled-row-stacks laper2-setting-row',
        keepsOwnSize(inline, width) ? 'laper2-ruled-row-own' : CONTROL_WIDTHS[width ?? 'input'],
      )}
    >
      <div className="laper2-field-title laper2-setting-row-title">
        <FieldLabel className="laper2-field-label">{label}</FieldLabel>
        {hint && <BaseField.Description className="laper2-field-hint">{hint}</BaseField.Description>}
      </div>
      <div className="laper2-ruled-row-end laper2-setting-row-control">
        {children}
        <SettingError error={props.error} missing={missing} className="laper2-field-error laper2-setting-row-error" />
      </div>
    </BaseField.Root>
  )
}

/** Settings saved together, each ruled from the one before it; disabled, every control in it is. */
export function FieldGroup(props: FieldGroupProps) {
  return (
    <BaseFieldset.Root disabled={props.disabled} className="laper2-setting-row-group">
      {props.children}
    </BaseFieldset.Root>
  )
}

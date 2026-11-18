import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'

import type { FieldProps } from '../contract/field'
import { FieldError, fieldRootProps } from '../contract/field'

/**
 * The name of a field. It is not a native <label>: a click focuses the control
 * without pressing it, so a select does not open and a switch does not flip.
 */
function FieldLabel(props: { className: string; children: React.ReactNode }) {
  return (
    <BaseField.Label nativeLabel={false} render={<div />} className={props.className}>
      {props.children}
    </BaseField.Label>
  )
}

/** A line of help under a label, set snug as Laper's are (leading-snug). */
const HINT_LINE = 'text-caption leading-snug text-ink-2'
/** What is wrong with a field, in its place under the control. */
const ERROR_LINE = 'text-caption leading-snug text-ink-danger'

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

/**
 * How wide a control is beside its name, as Laper's pages set them: a text field 256px, a
 * select 240px, a few segments sharing 320px (its theme row). Beside its name (`beside`, once
 * the card is wide enough for the two, @sm) the control starts at that width and gives way to
 * its name on a narrow card; a SettingRow keeps its name at least 112px (ROW_LABEL).
 * An inline row stands side by side at every width, so its control takes up to the width,
 * and on a narrow card what its name leaves (`inline`). SettingRow and a Row with a control
 * share it.
 */
export const CONTROL_WIDTH = {
  input: { beside: '@sm:basis-64', inline: 'flex-1 max-w-64' },
  select: { beside: '@sm:basis-60', inline: 'flex-1 max-w-60' },
  segmented: { beside: '@sm:basis-80', inline: 'flex-1 max-w-80' },
}

export type ControlWidth = keyof typeof CONTROL_WIDTH

/**
 * The name side of a row with a control beside it: it takes what the control leaves, up to
 * Laper's 240px, and never less than 112px, so the control gives way before the name does.
 */
const ROW_LABEL = 'min-w-0 @sm:min-w-28 @sm:flex-1 @sm:max-w-60'

/** How tall a control of each width stands (a field 36px, a few segments 32px), for the name beside it to stand on its middle. */
const CONTROL_HEIGHT = { input: 'min-h-9', select: 'min-h-9', segmented: 'min-h-8' }

/**
 * One setting in a card, as Laper's settings rows are: what it is on the left, the control on
 * the right, joined as one field, side by side whenever the card has room for both (@sm, a
 * dialog's card included) and stacked only on a phone's. Beside a field the label stands on
 * the field's middle (D1), and a hint under it keeps the row as compact as Laper's: label and
 * hint together sit level with the field. Once a required control has been left empty,
 * `missing` says so 4px under it, as a Field's error. An inline row sets the control level with
 * the top of its name, as Laper's switch rows do, so a long hint runs on below the two; the name
 * still stands on the middle of a control of a width (D1).
 */
export function SettingRow(props: {
  label: string
  hint?: string | undefined
  /** What is said under a required control that has been left empty. */
  missing?: string | undefined
  /** The control's width: beside its name a text field's unless said; in an inline row, the control's own unless said. */
  width?: ControlWidth | undefined
  /** For a small control, a switch or a few segments, which stays beside its label on a phone too. */
  inline?: boolean | undefined
  children: React.ReactNode
}) {
  const { label, hint, missing, inline = false, children } = props
  const layout = inline
    ? 'flex-row items-start justify-between gap-6'
    : 'flex-col gap-3 @sm:flex-row @sm:items-start @sm:justify-between @sm:gap-6 @lg:gap-20'
  // A control of its own size (a switch) never gives way; one with a width gives way to the name beside it.
  const control = inline
    ? props.width
      ? CONTROL_WIDTH[props.width].inline
      : 'shrink-0'
    : CONTROL_WIDTH[props.width ?? 'input'].beside
  return (
    <BaseField.Root validationMode="onBlur" className={`flex px-6 py-6 ${layout}`}>
      {/* Beside a field, at least as tall as it, label and hint centred on it together. */}
      <div
        className={
          inline
            ? `min-w-0 max-w-60 ${props.width ? `flex flex-col justify-center ${CONTROL_HEIGHT[props.width]}` : ''}`
            : `${ROW_LABEL} @sm:flex @sm:min-h-9 @sm:flex-col @sm:justify-center`
        }
      >
        <FieldLabel className="text-caption font-medium">{label}</FieldLabel>
        {hint && <BaseField.Description className={`mt-1 ${HINT_LINE}`}>{hint}</BaseField.Description>}
      </div>
      <div className={`flex min-w-0 flex-col gap-1 ${control}`}>
        {children}
        {missing && (
          <BaseField.Error match="valueMissing" className={ERROR_LINE}>
            {missing}
          </BaseField.Error>
        )}
      </div>
    </BaseField.Root>
  )
}

/**
 * SettingRows that are saved together, a line between each two. Disabling it disables every
 * control inside, Base UI ones included.
 */
export function FieldGroup(props: { disabled?: boolean | undefined; children: React.ReactNode }) {
  return (
    <BaseFieldset.Root disabled={props.disabled} className="divide-y divide-line">
      {props.children}
    </BaseFieldset.Root>
  )
}

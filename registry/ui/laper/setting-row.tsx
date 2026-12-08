import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'

import { FieldLabel, fieldRootProps } from '../contract/field'
import type { FieldGroupProps, SettingRowProps, SettingWidth } from '../contract/setting-row'
import { SettingError } from '../contract/setting-row'
import { ERROR_LINE, HINT_LINE } from './field'

/**
 * How wide a control is beside its name, as Laper's pages set them: a text field 256px, a
 * select 240px, a few segments sharing 320px (its theme row). Beside its name (`beside`, once
 * the card is wide enough for the two, @sm) the control starts at that width and gives way to
 * its name on a narrow card; a SettingRow keeps its name at least 112px (ROW_LABEL).
 * Inline, the control takes up to the width beside its name, and goes under the name where it
 * would not fit there whole (inlineRow).
 */
const CONTROL_WIDTH: Record<SettingWidth, { beside: string; inline: string }> = {
  input: { beside: '@sm:basis-64', inline: 'grow max-w-64' },
  select: { beside: '@sm:basis-60', inline: 'grow max-w-60' },
  segmented: { beside: '@sm:basis-80', inline: 'grow max-w-80' },
}

/**
 * A name and an inline control, in a SettingRow and a Row alike, aligned to their start: a
 * control at its own size (a switch, a button) beside the name at every width; one of a width
 * beside it while the two fit with the control's words whole, and otherwise on a line of its
 * own under the name, from the row's start, as Laper's stacked settings row holds what is too
 * wide to stand beside its name. `stack` is the room between the two when they are stacked.
 */
export const inlineRow = (width: SettingWidth | undefined, stack: string) =>
  `flex items-start justify-between gap-x-6 ${width ? `flex-wrap ${stack}` : ''}`

/**
 * Where a control stands beside its name, in a SettingRow and a Row alike: an inline one given
 * no width at its own size (a switch, a button), never giving way; any other at its width
 * (CONTROL_WIDTH), giving way to the name beside it.
 */
export const controlWidth = (width: SettingWidth | undefined, inline: boolean) =>
  inline ? (width ? CONTROL_WIDTH[width].inline : 'shrink-0') : CONTROL_WIDTH[width ?? 'input'].beside

/**
 * The name side of a row with a control beside it: it takes what the control leaves, up to
 * Laper's 240px, and never less than 112px, so the control gives way before the name does.
 */
const ROW_LABEL = 'min-w-0 @sm:min-w-28 @sm:flex-1 @sm:max-w-60'

/** How tall a control of each width stands (a field 36px, a few segments 32px), for the name beside it to stand on its middle. */
const CONTROL_HEIGHT: Record<SettingWidth, string> = { input: 'min-h-9', select: 'min-h-9', segmented: 'min-h-8' }

/**
 * The name's side of a row with an inline control, in a SettingRow and a Row alike, the row
 * aligned to its start: level with the top of a control at its own size, as Laper's switch rows
 * are, however many lines the name runs to; beside a control of a width, at least as tall as it,
 * the name on its middle (D1).
 */
export const inlineName = (width: SettingWidth | undefined) =>
  width ? `flex flex-col justify-center ${CONTROL_HEIGHT[width]}` : ''

/** The control's side of a SettingRow and of an inline Row: a column, so the control is laid as a box of its own, level with the top of the name, never on a line of text that would hold it to a baseline. */
export const CONTROL_SIDE = 'flex min-w-0 flex-col'

/**
 * One setting in a card, as Laper's settings rows are: what it is on the left, the control on
 * the right, joined as one field, side by side whenever the card has room for both (@sm, a
 * dialog's card included) and stacked only on a phone's. Beside a field the label stands on
 * the field's middle (D1), and a hint under it keeps the row as compact as Laper's: label and
 * hint together sit level with the field. What is wrong with the value is said 4px under the
 * control, as a Field's error. An inline row sets the control level with the top of its name,
 * as Laper's switch rows do, so a long hint runs on below the two; the name still stands on
 * the middle of a control of a width (D1), which goes under the name where it would not fit
 * beside it whole (inlineRow).
 */
export function SettingRow(props: SettingRowProps) {
  const { label, hint, missing, width, inline = false, children, ...rest } = props
  const layout = inline
    ? inlineRow(width, 'gap-y-3')
    : 'flex-col gap-3 @sm:flex-row @sm:items-start @sm:justify-between @sm:gap-6 @lg:gap-20'
  return (
    <BaseField.Root {...fieldRootProps(rest)} className={`flex px-6 py-6 ${layout}`}>
      {/* Beside a field, at least as tall as it, label and hint centred on it together. */}
      <div
        className={
          inline
            ? `min-w-0 max-w-60 ${inlineName(width)}`
            : `${ROW_LABEL} @sm:flex @sm:min-h-9 @sm:flex-col @sm:justify-center`
        }
      >
        <FieldLabel className="text-caption font-medium">{label}</FieldLabel>
        {hint && <BaseField.Description className={`mt-1 ${HINT_LINE}`}>{hint}</BaseField.Description>}
      </div>
      <div className={`${CONTROL_SIDE} gap-1 ${controlWidth(width, inline)}`}>
        {children}
        <SettingError error={props.error} missing={missing} className={ERROR_LINE} />
      </div>
    </BaseField.Root>
  )
}

/**
 * SettingRows that are saved together, a line between each two, as wide as its card however
 * long what a control shows (a fieldset is otherwise at least as wide as its content). Disabling
 * it disables every control inside, Base UI ones included.
 */
export function FieldGroup(props: FieldGroupProps) {
  return (
    <BaseFieldset.Root disabled={props.disabled} className="min-w-0 divide-y divide-line">
      {props.children}
    </BaseFieldset.Root>
  )
}

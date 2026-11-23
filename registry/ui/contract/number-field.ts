import type { NumberField } from '@base-ui/react/number-field'

import { useLabels } from './labels'

/**
 * What Base UI's number field takes that a caller decides: the value, what bounds it, how far
 * a step moves it, how it is written, and what a form makes of it.
 */
type RootProps = Pick<
  NumberField.Root.Props,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'onValueCommitted'
  | 'min'
  | 'max'
  | 'step'
  | 'smallStep'
  | 'largeStep'
  | 'snapOnStep'
  | 'allowOutOfRange'
  | 'allowWheelScrub'
  | 'format'
  | 'locale'
  | 'disabled'
  | 'readOnly'
  | 'required'
  | 'name'
  | 'form'
  | 'id'
>

/** What lands on the input typed into, rather than on the box around it: its name and its ref. */
type NumberInputProps = Pick<
  NumberField.Input.Props,
  'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'placeholder' | 'ref'
>

/**
 * A number typed or stepped, in every style: Base UI's number field, which a style dresses.
 * Its input is a text box said to be a number field (the labels' `numberField`), named by what
 * holds it, a field's label, or by `aria-label`, and inside a Base UI field takes part in it as
 * an Input does.
 *
 * - `value` is a number, or `null` while the field is empty, and `onValueChange` reports
 *   either as it is typed or stepped; `onValueCommitted` once it is settled (left, or a step
 *   let go).
 * - The arrow keys step it by `step` (1 unless given), Shift by `largeStep` and Alt by
 *   `smallStep`; Home and End go to `min` and `max`. A value typed past either end is brought
 *   back to it as the field is left, unless `allowOutOfRange` lets the field's own check
 *   find it wrong instead.
 * - `format` is how it is written (`Intl.NumberFormat`'s options). Unless it says otherwise
 *   the number is written as `Intl.NumberFormat` writes it in the page's language (`locale`
 *   where given), so 1234 is 1,234 in English; `useGrouping: false` writes it 1234. With
 *   `maximumFractionDigits` it says how many places after the point it keeps, a typed value
 *   rounded to them as the field is left. A unit, a currency or a percentage written into the
 *   value is said there too.
 */
export interface NumberFieldProps extends RootProps, NumberInputProps {
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/**
 * A style's NumberField props, parted between the input typed into and the rest, for Base UI's
 * root. The input is said to be a number field (the labels' `numberField`). What was not given
 * is left out of the input's: a name or description passed as nothing would stand over the one
 * the field around it gives.
 */
export function useNumberFieldProps<Given extends NumberFieldProps>(props: Given) {
  const labels = useLabels()
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    placeholder,
    ref,
    ...root
  } = props
  const input: NumberInputProps & { 'aria-roledescription': string } = {
    ...(ariaLabel !== undefined && { 'aria-label': ariaLabel }),
    ...(ariaLabelledBy !== undefined && { 'aria-labelledby': ariaLabelledBy }),
    ...(ariaDescribedBy !== undefined && { 'aria-describedby': ariaDescribedBy }),
    ...(placeholder !== undefined && { placeholder }),
    ...(ref !== undefined && { ref }),
    'aria-roledescription': labels.numberField,
  }
  return { input, root }
}

declare module './components' {
  interface Contract {
    NumberField: NumberFieldProps
  }
}

import { NumberField as BaseNumberField } from '@base-ui/react/number-field'

import { useLabels } from '../contract/labels'
import type { NumberFieldProps as ContractProps } from '../contract/number-field'
import { useNumberFieldProps } from '../contract/number-field'
import { StepDownIcon, StepUpIcon } from './icons'
import { FieldPlaceholder, PLACEHELD, PLACEHOLDER_STACK } from './input'

/** The contract's NumberField, with its unit set inside the field. */
export type NumberFieldProps = ContractProps & {
  /** What the number counts, set inside the field on the right: `GB`, `days`. */
  unit?: string | undefined
}

/**
 * A step, as Laper's NumberStepper draws its arrows: a 36px square on 8px corners, the muted
 * grey edged by the line, its chevron 16px in the secondary ink. Under the pointer it grows a
 * little and a ring of the brand spreads round it, and it gives under a press (keeping its size
 * for those who ask for less motion). Where the value can go no further that way, or cannot be
 * changed, it fades and answers nothing.
 */
const STEP =
  'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-tray text-ink-2 transition-[transform,box-shadow,opacity] duration-(--duration-quick) ease-standard focus-visible:outline-none not-data-disabled:not-data-readonly:motion-safe:hover:scale-105 not-data-disabled:not-data-readonly:hover:shadow-halo not-data-disabled:not-data-readonly:motion-safe:active:scale-95 data-disabled:cursor-not-allowed data-disabled:opacity-60 data-readonly:cursor-default data-readonly:opacity-60'

/**
 * The value between the steps, as the NumberStepper's: as wide as the steps leave it, on 8px
 * corners, its 12px figures medium and centred, 12px in from its edges (48px from both where a
 * unit stands at its end). Figures longer than it are cut short with an ellipsis while it is
 * left, and scroll under the caret while it has the focus. Nothing answers the pointer; in focus
 * its edge turns the brand's and the glow spreads round it, as an Input's; wrong, its edge is red.
 */
const VALUE = `h-9 w-full min-w-15 rounded-lg border border-line bg-input text-center text-ellipsis text-caption font-medium text-ink tabular-nums outline-none transition-[border-color,box-shadow] duration-(--duration-quick) ease-standard focus:border-brand focus:shadow-glow data-invalid:border-danger data-invalid:focus:shadow-glow-danger data-disabled:cursor-not-allowed data-disabled:opacity-60 ${PLACEHELD}`

/**
 * The value's placeholder, drawn over it (FieldPlaceholder): in its edge, padding and type, in
 * the regular weight and the secondary ink, and centred as the figures are until it runs past
 * the field, where it is cut short with an ellipsis.
 */
const VALUE_PLACEHOLDER = 'justify-center border border-transparent text-caption text-ink-2'

/**
 * A number within a range, as Laper's NumberStepper: the value typed between a step down and a
 * step up, 8px apart, its figures of one width, its unit set inside the field on the right.
 * The steps are for the pointer; the keyboard steps from the field with the arrow keys.
 */
export function NumberField(props: NumberFieldProps) {
  const { input, root } = useNumberFieldProps(props)
  const { unit, className = '', ...rest } = root
  const labels = useLabels()
  const inset = unit ? 'px-12' : 'px-3'
  return (
    <BaseNumberField.Root {...rest} className={className}>
      <BaseNumberField.Group className="flex items-center gap-2">
        <BaseNumberField.Decrement aria-label={labels.decrease} className={STEP}>
          <StepDownIcon />
        </BaseNumberField.Decrement>
        <span className={`relative ${PLACEHOLDER_STACK} min-w-0 flex-1`}>
          <BaseNumberField.Input {...input} className={`${VALUE} ${inset}`} />
          <FieldPlaceholder text={input.placeholder} className={`${VALUE_PLACEHOLDER} ${inset}`} />
          {unit && (
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-caption text-ink-2">
              {unit}
            </span>
          )}
        </span>
        <BaseNumberField.Increment aria-label={labels.increase} className={STEP}>
          <StepUpIcon />
        </BaseNumberField.Increment>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  )
}

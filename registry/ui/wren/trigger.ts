import { clsx } from 'clsx'

// The field a choice is shown in and opened from, drawn by styles/wren/parts/trigger.css: a box
// holding the control, which shows the choice and a chevron at its end, and the clear button
// laid over the control's end. A Select, a Combobox and a DatePicker wear it.

const SIZES = {
  sm: 'wren-trigger-sm',
  md: 'wren-trigger-md',
}

const LOOKS = {
  field: 'wren-trigger-field',
  ghost: 'wren-trigger-ghost',
}

type TriggerSize = keyof typeof SIZES

/**
 * `field`, in a form, is drawn as the inputs around it. `ghost` has no shell until the pointer is
 * over it, for a toolbar or a table's cell, where a row of shells is noise.
 */
export type TriggerLook = keyof typeof LOOKS

/** The classes of the box, in a size and a look; `clearable` where a clear button stands before the chevron. */
export const triggerBox = (size: TriggerSize, look: TriggerLook, clearable = false) =>
  clsx('wren-trigger', SIZES[size], LOOKS[look], clearable && 'wren-trigger-clearable')

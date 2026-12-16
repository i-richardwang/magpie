import { clsx } from 'clsx'

// The field a choice is shown in and opened from, drawn by styles/laper2/parts/trigger.css: a box
// holding the control, which shows the choice and a chevron at its end, and the clear button
// laid over the control's end. A Select, a Combobox, a TreeSelect and a DatePicker wear it.

const SIZES = {
  sm: 'laper2-trigger-sm',
  md: 'laper2-trigger-md',
}

const LOOKS = {
  field: 'laper2-trigger-field',
  compact: 'laper2-trigger-compact',
  pill: 'laper2-trigger-pill',
}

type TriggerSize = keyof typeof SIZES

/**
 * `field`, in a form, is Laper's select, as wide as its column, at either size. `compact`, in a
 * row of small controls, is Laper's dropdown select as its pagination sizes it, 32 × 80. `pill`,
 * in a page's header, is Laper's header pill, as wide as its words. The last two have one size,
 * their own.
 */
export type TriggerLook = keyof typeof LOOKS

/** The classes of the box, in a size and a look; `clearable` where a clear button stands before the chevron. */
export const triggerBox = (size: TriggerSize, look: TriggerLook, clearable = false) =>
  clsx('laper2-trigger', look === 'field' && SIZES[size], LOOKS[look], clearable && 'laper2-trigger-clearable')

import { clsx } from 'clsx'
import { X } from 'lucide-react'

import { useLabels } from '../contract/labels'

// The button that empties a field, drawn by styles/wren/components/clear-button.css: a
// Select's beside its trigger, a DatePicker's over its calendar, a SearchInput's in its shell.
// A Combobox's is Base UI's own Clear, wearing the same sheet.

export interface ClearButtonProps {
  onClear: () => void
  /** A 16px disc in the faintest ink with the cross cut out of it, rather than the cross alone. */
  disc?: boolean | undefined
  className?: string | undefined
}

/**
 * The cross that empties a field, for a pointer: the keyboard empties the field from its own
 * control, so the button is no stop for Tab, and a press on it leaves the focus where it was.
 */
export function ClearButton(props: ClearButtonProps) {
  const { onClear, disc = false, className } = props
  const labels = useLabels()
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={labels.clear}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClear}
      className={clsx('wren-clear-button', disc && 'wren-clear-button-disc', className)}
    >
      <X aria-hidden="true" size={disc ? 10 : 14} />
    </button>
  )
}

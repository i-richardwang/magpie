import type { ButtonProps } from './button'

/**
 * An action that cannot be undone, in every style: a Button in the `danger` look saying
 * `label`, which, pressed, asks first in a ConfirmDialog (`danger`) titled with the question
 * (`Labels.confirm`, "Delete?"), saying `description` under it, its action `confirmLabel`. Only
 * that action calls `onConfirm`, and the dialog closes as it does; Cancel or Escape close it
 * with nothing done. The button takes a Button's states: disabled or `loading`, a press opens
 * nothing, and while the action runs (`loading`) it shows it, as a Button does.
 */
export interface ConfirmButtonProps extends Omit<ButtonProps, 'variant' | 'children' | 'onClick'> {
  /** What it does, in a word or two ("Delete"), on the button and in the question. */
  label: string
  /** The dialog's action, what it does in a few words ("Delete project"). */
  confirmLabel: React.ReactNode
  /** What going ahead will do, or what is lost, read out with the question. */
  description?: React.ReactNode | undefined
  /** The action was confirmed. */
  onConfirm: () => void
}

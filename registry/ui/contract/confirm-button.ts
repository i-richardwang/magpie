import { useState } from 'react'

import type { ButtonProps } from './button'
import { useLabels } from './labels'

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

/**
 * What a style's ConfirmButton gives its Button and its ConfirmDialog: the button, in the
 * `danger` look, opens the dialog; the dialog asks the question and, on its action alone,
 * closes and calls `onConfirm`.
 */
export function useConfirmButton(props: ConfirmButtonProps) {
  const labels = useLabels()
  const { label, confirmLabel, description, onConfirm, ...rest } = props
  const [open, setOpen] = useState(false)
  return {
    button: { ...rest, variant: 'danger' as const, onClick: () => setOpen(true), children: label },
    dialog: {
      open,
      onOpenChange: setOpen,
      title: labels.confirm(label),
      description,
      confirmLabel,
      variant: 'danger' as const,
      onConfirm: () => {
        setOpen(false)
        onConfirm()
      },
    },
  }
}

declare module './components' {
  interface Contract {
    ConfirmButton: ConfirmButtonProps
  }
}

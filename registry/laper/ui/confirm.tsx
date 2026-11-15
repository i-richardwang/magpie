import { useState } from 'react'

import type { ButtonProps } from './button'
import { Button } from './button'
import { ConfirmDialog } from './overlay'

/**
 * An action that cannot be undone, as docs/design-system.md → Dialogs has it and Laper's
 * Delete is: a filled red danger button in its own row of a 危险操作 Section, which opens a
 * ConfirmDialog titled "确定{label}？" whose action is `confirmLabel`. While the action runs
 * (loading) the button shows a spinner.
 */
export function ConfirmButton(
  props: Omit<ButtonProps, 'variant' | 'children' | 'onClick'> & {
    label: string
    /** The confirm dialog's action label. */
    confirmLabel: string
    /** A line under the title on what will be lost. */
    description?: React.ReactNode
    onConfirm: () => void
  },
) {
  const { label, confirmLabel, description, onConfirm, ...rest } = props
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button {...rest} variant="danger" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`确定${label}？`}
        description={description}
        confirmLabel={confirmLabel}
        onConfirm={onConfirm}
      />
    </>
  )
}

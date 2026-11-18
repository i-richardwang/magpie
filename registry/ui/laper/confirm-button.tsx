import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { ButtonProps } from './button'
import { Button } from './button'
import { ConfirmDialog } from './dialog'

/**
 * An action that cannot be undone, as docs/laper.md → Dialogs has it and Laper's
 * Delete is: a filled red danger button in its own row of a Section of such actions, which
 * opens a ConfirmDialog asking about `label` (Labels.confirm) whose action is `confirmLabel`.
 * While the action runs (loading) the button shows a spinner.
 */
export function ConfirmButton(
  props: Omit<ButtonProps, 'variant' | 'children' | 'onClick'> & {
    label: string
    /** The confirm dialog's action label. */
    confirmLabel: string
    /** A line under the title on what will be lost. */
    description?: React.ReactNode | undefined
    onConfirm: () => void
  },
) {
  const labels = useLabels()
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
        title={labels.confirm(label)}
        description={description}
        confirmLabel={confirmLabel}
        variant="danger"
        onConfirm={() => {
          setOpen(false)
          onConfirm()
        }}
      />
    </>
  )
}

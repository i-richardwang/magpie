import { useState } from 'react'

import type { ConfirmButtonProps } from '../contract/confirm-button'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { ConfirmDialog } from './dialog'

/**
 * An action that cannot be undone, as docs/laper.md → Dialogs has it and Laper's Delete is: a
 * filled red danger button, in its own row of a Section of such actions, which opens a
 * ConfirmDialog asking about `label` whose action is `confirmLabel`. While the action runs
 * (`loading`) the button shows a spinner.
 */
export function ConfirmButton(props: ConfirmButtonProps) {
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

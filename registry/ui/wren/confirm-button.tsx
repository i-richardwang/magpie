import type { ConfirmButtonProps } from '../contract/confirm-button'
import { useConfirmButton } from '../contract/confirm-button'
import { Button } from './button'
import { ConfirmDialog } from './dialog'

/**
 * An action that cannot be undone: wren's danger Button, which asks first in its ConfirmDialog,
 * as a destructive action is confirmed in a modal; the question is `label`'s, the action
 * `confirmLabel`. While the action runs (`loading`) the button shows its spinner.
 */
export function ConfirmButton(props: ConfirmButtonProps) {
  const { button, dialog } = useConfirmButton(props)
  return (
    <>
      <Button {...button} />
      <ConfirmDialog {...dialog} />
    </>
  )
}

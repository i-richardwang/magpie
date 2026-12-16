import type { ConfirmButtonProps } from '../contract/confirm-button'
import { useConfirmButton } from '../contract/confirm-button'
import { Button } from './button'
import { ConfirmDialog } from './dialog'

/**
 * An action that cannot be undone, as Laper's Delete account is: its filled danger Button, which
 * asks first in its ConfirmDialog, the question `label`'s and the action `confirmLabel`. While
 * the action runs (`loading`) the button is at work as a Button is: Laper's shimmer sweeps under
 * its words.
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

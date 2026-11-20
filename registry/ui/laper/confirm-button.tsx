import type { ConfirmButtonProps } from '../contract/confirm-button'
import { useConfirmButton } from '../contract/confirm-button'
import { Button } from './button'
import { ConfirmDialog } from './dialog'

/**
 * An action that cannot be undone, as docs/laper.md → Dialogs has it and Laper's Delete is: a
 * filled red danger button, in its own row of a Section of such actions, which opens a
 * ConfirmDialog asking about `label` whose action is `confirmLabel`. While the action runs
 * (`loading`) the button shows a spinner.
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

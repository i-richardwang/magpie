import { CloseButton } from '../../../../registry/ui/laper/close-button'
import { Case } from '../../demo'

export const title = 'Close button'

export default function CloseButtonDemo() {
  return (
    <>
      <Case
        title="In a dialog's corner"
        note="36px, 40px on a wide screen. Under the pointer it lies on the tray's grey and grows on a spring; it names itself in a tooltip."
      >
        <CloseButton />
        <CloseButton aria-label="Close the history" />
      </Case>
      <Case title="At a toast's end" note="40px always, round the toast's timer.">
        <CloseButton size="lg" />
      </Case>
      <Case title="Disabled" note="It fades to half and takes no press.">
        <CloseButton disabled />
      </Case>
    </>
  )
}

import { CloseButton } from '../../../../registry/ui/cromma/close-button'
import { Case } from '../../demo'

export const title = 'CloseButton'

export default function CloseButtonDemo() {
  return (
    <>
      <Case
        title="In a dialog's corner"
        note="A bare circle, 36px across, that lights under the pointer. It names itself in the browser's own tip."
      >
        <CloseButton />
        <CloseButton aria-label="Close the history" />
      </Case>
      <Case title="Disabled" note="Its cross is faint, and it takes no press.">
        <CloseButton disabled />
      </Case>
    </>
  )
}

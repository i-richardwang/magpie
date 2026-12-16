import { CloseButton } from '../../../../registry/ui/laper2/close-button'
import { Case } from '../../demo'

export const title = 'CloseButton'

export default function CloseButtonDemo() {
  return (
    <>
      <Case
        title="In a card's corner"
        note="Laper's CircleButton: a round raised plaque, 36px, 40px from 1280px wide. Under the pointer it lightens and lifts; pressed, it sinks a pixel. It names itself in a tooltip."
      >
        <CloseButton />
        <CloseButton aria-label="Close the history" />
      </Case>
      <Case title="Disabled" note="It fades to half and takes no press.">
        <CloseButton disabled />
      </Case>
    </>
  )
}

import { Button } from '../../../../registry/ui/wren/button'
import { Popover } from '../../../../registry/ui/wren/popover'
import { Case } from '../../demo'

export const title = 'Popover on hover'

export default function PopoverOnHoverDemo() {
  return (
    <Case
      title="Opened by resting the pointer"
      note="It opens as the pointer rests on the button, and goes once the pointer has left both the button and the card. A press still opens it."
    >
      <Popover aria-label="Who sees it" openOnHover trigger={<Button>Who sees it</Button>}>
        <p className="max-w-64">The Design and Sales teams, and anyone they share it with.</p>
      </Popover>
    </Case>
  )
}

import { Button } from '../../../../registry/ui/laper/button'
import { Popover, PopoverPill } from '../../../../registry/ui/laper/popover'
import { Case, Icon } from '../../demo'

export const title = 'PopoverPill'

const Screen = () => <Icon d="M3 5h18v11H3zM8 20h8M12 16v4" />
const Coin = () => <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 12h6" />

export default function PillButtonDemo() {
  return (
    <>
      <Case
        title="In a page's header"
        note="One size: 32px, the icon in even padding, 12px medium words on the sidebar's grey, darker under the pointer."
      >
        <Button variant="pill" icon={<Coin />} aria-label="120 credits">
          120
        </Button>
        <Button variant="pill" icon={<Screen />}>
          Desktop
        </Button>
        <Button variant="pill">Words alone</Button>
      </Case>
      <Case
        title="Opening a card"
        note="It names the choice made in the card, and is held darker while the card is open."
      >
        <Popover aria-label="Shown" trigger={<PopoverPill aria-label="Shown" label="Every column" />}>
          <p className="text-body text-ink-2">The columns the table shows.</p>
        </Popover>
      </Case>
    </>
  )
}

import { Button } from '../../../../registry/ui/laper2/button'
import { Case, Icon } from '../../demo'

export const title = 'Pill button'

const Screen = () => <Icon d="M3 5h18v11H3zM8 20h8M12 16v4" />
const Coin = () => <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 12h6" />

export default function PillButtonDemo() {
  return (
    <Case
      title="In a page's header"
      note="Laper's header pills: the small plaque made 32px tall on a 12px corner, 6px apart, lifting under the pointer. A figure is set by the page in Laper's mono with even figures, as its credits are."
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="pill" icon={<Screen />}>
          Desktop
        </Button>
        <Button variant="pill" icon={<Coin />} aria-label="120 credits" className="font-mono tabular-nums">
          120
        </Button>
        <Button variant="pill">Words alone</Button>
        <Button variant="pill" icon={<Coin />} disabled>
          Disabled
        </Button>
      </div>
    </Case>
  )
}

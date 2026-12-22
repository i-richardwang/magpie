import { Button } from '../../../../registry/ui/cromma/button'
import { Case, Icon, Plus } from '../../demo'

export const title = 'Pill button'

const Star = () => <Icon d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9z" />

export default function PillButtonDemo() {
  return (
    <Case
      title="In a pane's head"
      note="CrommaCode's head keys: the plain key as a pill 32px high, its words a caption's size."
    >
      <Button size="pill">Overview</Button>
      <Button size="pill" icon={<Star />}>
        Default: Last used
      </Button>
      <Button size="pill" icon={<Plus />}>
        Add manually
      </Button>
      <Button size="pill" variant="primary">
        Publish
      </Button>
      <Button size="pill" icon={<Plus />} disabled>
        Disabled
      </Button>
    </Case>
  )
}

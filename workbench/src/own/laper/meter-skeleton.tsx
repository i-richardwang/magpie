import { Meter, MeterSkeleton } from '../../../../registry/ui/laper/meter'
import { Case } from '../../demo'

export const title = 'Meter skeleton'

export default function MeterSkeletonDemo() {
  return (
    <>
      <Case
        title="While the reading loads"
        note="The meter's place, its height and round ends, shimmering until the reading comes."
        layout="stack"
      >
        <MeterSkeleton />
        <Meter aria-label="Credits used" value={64} />
      </Case>
      <Case title="Small" layout="stack">
        <MeterSkeleton size="sm" />
        <Meter aria-label="Credits used" size="sm" value={64} />
      </Case>
    </>
  )
}

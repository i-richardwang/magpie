import { Button } from '../../../../registry/ui/laper/button'
import { Meter } from '../../../../registry/ui/laper/meter'
import { Paper, PaperGrid, PaperSkeleton, PaperUnavailable } from '../../../../registry/ui/laper/paper'
import { Skeleton } from '../../../../registry/ui/laper/skeleton'
import { Case } from '../../demo'

export const title = 'Paper'

/** A paper's figures: what it measures, each named over its bar. */
function Figures({ names }: { names: readonly string[] }) {
  return (
    <div className="flex flex-col gap-4">
      {names.map((name, index) => (
        <div key={name} className="flex flex-col gap-2">
          <p className="text-caption text-ink-2">{name}</p>
          <Meter aria-label={name} value={(index * 37 + 24) % 100} />
        </div>
      ))}
    </div>
  )
}

export default function PaperDemo() {
  return (
    <Case title="Papers side by side" note="Still under the pointer: a paper opens nothing (D24)." layout="wide">
      <div className="@container">
        <PaperGrid>
          <Paper index={0} title="North office" description="Team plan · billed monthly">
            <Figures names={['Seats', 'Storage', 'Exports']} />
          </Paper>
          <Paper index={1} title="A name long enough to run onto a second line of the paper">
            <Figures names={['Seats']} />
          </Paper>
          <Paper index={2} title="East office" description="Team plan">
            <PaperUnavailable
              status="Not read for 3 days"
              action={
                <Button variant="secondary" size="sm">
                  Check
                </Button>
              }
            />
          </Paper>
          <PaperSkeleton index={3}>
            <div className="flex flex-col gap-4">
              {[0, 1, 2].map((line) => (
                <div key={line} className="flex flex-col gap-2">
                  <Skeleton className="w-16" />
                  <Skeleton shape="control" className="h-2" />
                </div>
              ))}
            </div>
          </PaperSkeleton>
        </PaperGrid>
      </div>
    </Case>
  )
}

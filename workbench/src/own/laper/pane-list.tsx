import { Button } from '../../../../registry/ui/laper/button'
import { Meter } from '../../../../registry/ui/laper/meter'
import { PaneItem, PaneList, PaneUnavailable } from '../../../../registry/ui/laper/pane-list'
import { Skeleton } from '../../../../registry/ui/laper/skeleton'
import { Case } from '../../demo'

export const title = 'Pane list'

/** A side panel's column, as wide as one beside a page's main panel. */
function Pane({ children }: { children: React.ReactNode }) {
  return <div className="@container w-80 rounded-xl border border-line bg-panel">{children}</div>
}

export default function PaneListDemo() {
  return (
    <>
      <Case title="Entries" note="A faint light under the pointer." layout="stack">
        <Pane>
          <PaneList>
            <PaneItem index={0} title="North office" description="Team plan">
              <Meter aria-label="Seats used" value={62} />
            </PaneItem>
            <PaneItem index={1} title="South office">
              <Meter aria-label="Seats used" value={18} />
            </PaneItem>
          </PaneList>
        </Pane>
      </Case>
      <Case title="An entry with nothing to show" layout="stack">
        <Pane>
          <PaneList>
            <PaneItem index={0} title="East office" description="Team plan">
              <PaneUnavailable
                status="Not read for 3 days"
                action={
                  <Button variant="secondary" size="sm">
                    Check
                  </Button>
                }
              />
            </PaneItem>
          </PaneList>
        </Pane>
      </Case>
      <Case title="While the entries are read" layout="stack">
        <Pane>
          <PaneList>
            {[0, 1].map((index) => (
              <PaneItem
                key={index}
                index={index}
                title={<Skeleton className="w-24" />}
                description={<Skeleton className="w-16" />}
              >
                <Skeleton shape="control" className="h-2" />
              </PaneItem>
            ))}
          </PaneList>
        </Pane>
      </Case>
    </>
  )
}

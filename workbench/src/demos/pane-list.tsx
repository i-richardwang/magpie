import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'PaneList'
export const group = 'Layout'

/** A side panel's column, as wide as one beside a page's main panel. */
function Pane({ children }: { children: React.ReactNode }) {
  return <div className="@container w-80 rounded-lg border border-line bg-page">{children}</div>
}

const READERS = [
  { name: 'Ada Lin', papers: '14 papers this month', read: '1,240 pages read' },
  { name: 'Sam Reyes', papers: '9 papers this month', read: '860 pages read' },
  { name: 'Kim Osei', papers: '6 papers this month', read: '512 pages read' },
] as const

const TERMS = [
  { name: 'Design', people: '214 people' },
  { name: 'Research', people: '96 people' },
  { name: 'Operations', people: '58 people' },
] as const

export default function PaneListDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Entries" layout="stack">
        <Pane>
          <ui.PaneList aria-label="Accounts">
            <ui.PaneItem title="North office" description="Team plan">
              31 of 50 seats
            </ui.PaneItem>
            <ui.PaneItem title="South office">9 of 50 seats</ui.PaneItem>
          </ui.PaneList>
        </Pane>
      </Case>
      <Case title="Entries led by who they stand for" layout="stack">
        <Pane>
          <ui.PaneList aria-label="Readers">
            {READERS.map((reader) => (
              <ui.PaneItem
                key={reader.name}
                avatar={<ui.Avatar name={reader.name} />}
                title={reader.name}
                description={reader.papers}
              >
                {reader.read}
              </ui.PaneItem>
            ))}
          </ui.PaneList>
        </Pane>
      </Case>
      <Case title="Entries that open what they stand for" note="The one open in the page is marked." layout="stack">
        <Pane>
          <ui.PaneList aria-label="Terms">
            {TERMS.map((term, index) => (
              <ui.PaneItem
                key={term.name}
                title={
                  <ui.PaneLink href="#/pane-list" current={index === 0}>
                    {term.name}
                  </ui.PaneLink>
                }
                description={term.people}
              />
            ))}
          </ui.PaneList>
        </Pane>
      </Case>
      <Case title="An entry with nothing to show" layout="stack">
        <Pane>
          <ui.PaneList aria-label="Accounts">
            <ui.PaneItem
              title="East office"
              description="Team plan"
              unavailable={{
                reason: 'Not read for 3 days',
                action: (
                  <ui.ButtonLink href="#/pane-list" size="sm">
                    Check
                  </ui.ButtonLink>
                ),
              }}
            />
          </ui.PaneList>
        </Pane>
      </Case>
      <Case title="While the entries are read" layout="stack">
        <Pane>
          <div aria-hidden="true">
            <ui.PaneList>
              {[0, 1].map((place) => (
                <ui.PaneItem
                  key={place}
                  title={<ui.Skeleton className="w-24" />}
                  description={<ui.Skeleton className="w-16" />}
                >
                  <ui.Skeleton className="w-20" />
                </ui.PaneItem>
              ))}
            </ui.PaneList>
          </div>
        </Pane>
      </Case>
    </>
  )
}

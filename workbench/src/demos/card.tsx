import type { Style } from '../../../styles'
import { Case } from '../demo'

export const title = 'Card'
export const group = 'Layout'

/** What a card measures, each named over its bar, as an app lays its figures in one. */
function Figures({ ui, names }: { ui: Style; names: readonly string[] }) {
  return (
    <div className="flex flex-col gap-4">
      {names.map((name, index) => (
        <div key={name} className="flex flex-col gap-2">
          <p className="text-caption text-ink-2">{name}</p>
          <ui.Meter aria-label={name} value={(index * 37 + 24) % 100} />
        </div>
      ))}
    </div>
  )
}

/** The counts a card is summed up by, side by side. */
function Counts({ counts }: { counts: ReadonlyArray<readonly [string, string]> }) {
  return (
    <dl className="flex gap-6">
      {counts.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-caption text-ink-2">{label}</dt>
          <dd className="font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A card's figures while they are read: a name and a bar for each. */
function FiguresHeld({ ui }: { ui: Style }) {
  return (
    <div className="flex flex-col gap-4">
      {[0, 1, 2].map((line) => (
        <div key={line} className="flex flex-col gap-2">
          <ui.Skeleton className="w-16" />
          <ui.Skeleton className="h-2 w-full" />
        </div>
      ))}
    </div>
  )
}

export default function CardDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Cards side by side" note="A card that opens nothing stays still under the pointer." layout="wide">
        <div className="@container">
          <ui.CardGrid aria-label="Subscriptions">
            <ui.Card title="North office" description="Team plan · billed monthly">
              <Figures ui={ui} names={['Seats', 'Storage', 'Exports']} />
            </ui.Card>
            <ui.Card title="A name long enough to run onto a second line of the card, and past it">
              <Figures ui={ui} names={['Seats']} />
            </ui.Card>
            <ui.Card
              title="East office"
              description="Team plan"
              unavailable={{
                reason: 'Not read for 3 days',
                action: (
                  <ui.ButtonLink href="#/card" size="sm">
                    Check
                  </ui.ButtonLink>
                ),
              }}
            />
            <ui.CardSkeleton>
              <FiguresHeld ui={ui} />
            </ui.CardSkeleton>
          </ui.CardGrid>
        </div>
      </Case>
      <Case
        title="Cards that open their page"
        note="The title is the link; the whole card is its hit area."
        layout="wide"
      >
        <div className="@container">
          <ui.CardGrid aria-label="Models">
            <ui.Card title={<ui.CardLink href="#/card">Counter</ui.CardLink>} description="Cars, bicycles, people">
              <Counts
                counts={[
                  ['Versions', '3'],
                  ['Training sets', '2'],
                  ['Runs', '14'],
                ]}
              />
            </ui.Card>
            <ui.Card title={<ui.CardLink href="#/card">Sorter</ui.CardLink>} description="Parcels by size">
              <Counts
                counts={[
                  ['Versions', '1'],
                  ['Training sets', '1'],
                  ['Runs', '2'],
                ]}
              />
            </ui.Card>
          </ui.CardGrid>
        </div>
      </Case>
      <Case title="While the cards are read" layout="wide">
        <div className="@container">
          <ui.CardGrid aria-label="Subscriptions">
            {[0, 1].map((place) => (
              <ui.CardSkeleton key={place}>
                <FiguresHeld ui={ui} />
              </ui.CardSkeleton>
            ))}
          </ui.CardGrid>
        </div>
      </Case>
    </>
  )
}

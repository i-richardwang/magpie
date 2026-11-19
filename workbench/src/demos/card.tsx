import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Card'
export const group = 'Layout'

/** What a card measures, each name at the start of its line and its figure at the end. */
function Figures({ figures }: { figures: ReadonlyArray<readonly [string, string]> }) {
  return (
    <dl className="flex flex-col gap-2">
      {figures.map(([name, figure]) => (
        <div key={name} className="flex justify-between gap-4">
          <dt className="text-ink-2">{name}</dt>
          <dd className="tabular-nums">{figure}</dd>
        </div>
      ))}
    </dl>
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

/** A card's figures while they are read: a name and a figure for each. */
function FiguresHeld({ ui }: { ui: Style }) {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((line) => (
        <div key={line} className="flex justify-between gap-4">
          <ui.Skeleton className="w-16" />
          <ui.Skeleton className="w-12" />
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
              <Figures
                figures={[
                  ['Seats', '31 of 50'],
                  ['Storage', '12 GB'],
                  ['Exports', '208'],
                ]}
              />
            </ui.Card>
            <ui.Card title="A name long enough to run onto a second line of the card, and past it">
              <Figures figures={[['Seats', '9 of 50']]} />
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
                  ['Runs', '14'],
                ]}
              />
            </ui.Card>
            <ui.Card title={<ui.CardLink href="#/card">Sorter</ui.CardLink>} description="Parcels by size">
              <Counts
                counts={[
                  ['Versions', '1'],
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

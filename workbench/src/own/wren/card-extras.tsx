import { Network } from 'lucide-react'

import { Card, CardGrid, CardLink } from '../../../../registry/ui/wren/card'
import { PaneItem, PaneLink, PaneList } from '../../../../registry/ui/wren/pane-list'
import { Case } from '../../demo'

export const title = 'Card and entry extras'

export default function CardExtrasDemo() {
  return (
    <>
      <Case title="A card led by an icon" note="The tile marks what kind of thing the card stands for." layout="wide">
        <CardGrid aria-label="Models">
          <Card
            icon={<Network />}
            title={<CardLink href="#/card-extras">Counter</CardLink>}
            description="Cars, bicycles, people"
          />
          <Card icon={<Network />} title="Sorter" description="Parcels by size" />
        </CardGrid>
      </Case>
      <Case title="Entries with a note at their end" layout="stack">
        <div className="w-80 rounded-lg border border-line bg-page p-1">
          <PaneList aria-label="Terms">
            <PaneItem
              title={<PaneLink href="#/card-extras">Design</PaneLink>}
              description="Studio and product"
              extra="214"
            />
            <PaneItem title={<PaneLink href="#/card-extras">Research</PaneLink>} extra="96" />
          </PaneList>
        </div>
      </Case>
    </>
  )
}

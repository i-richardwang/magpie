import { FlaskConical, Network, PenTool } from 'lucide-react'

import { Card, CardGrid, CardLink } from '../../../../registry/ui/wren/card'
import { PaneItem, PaneLink, PaneList } from '../../../../registry/ui/wren/pane-list'
import { Case } from '../../demo'

export const title = 'Card and PaneList extras'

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
      <Case title="Entries led by an icon" layout="stack">
        <div className="w-80 max-w-full rounded-lg border border-line bg-page">
          <PaneList aria-label="Terms">
            <PaneItem
              avatar={<PenTool />}
              title={
                <PaneLink href="#/card-extras" current>
                  Design
                </PaneLink>
              }
              description="Studio and product"
            >
              214
            </PaneItem>
            <PaneItem avatar={<FlaskConical />} title={<PaneLink href="#/card-extras">Research</PaneLink>}>
              96
            </PaneItem>
          </PaneList>
        </div>
      </Case>
    </>
  )
}

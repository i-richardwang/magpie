import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Legend'
export const group = 'Data'

// The series in the chart roles every style defines, in order.
const PARTS = [
  { id: 'north', label: 'North', color: 'var(--color-chart-1)', value: '84,210', detail: '61% · $1,204' },
  { id: 'south', label: 'South', color: 'var(--color-chart-2)', value: '41,903', detail: '30% · $598' },
  { id: 'west', label: 'West', color: 'var(--color-chart-3)', value: '12,488', detail: '9% · $177' },
]

const PRODUCTS = [
  { id: 'panels', label: 'Solar Panels', color: 'var(--color-chart-1)' },
  { id: 'inverters', label: 'Inverters', color: 'var(--color-chart-2)' },
]

export default function LegendDemo({ ui }: { ui: Style }) {
  const [picked, setPicked] = useState<string | null>('north')
  const [product, setProduct] = useState<string | null>(null)
  return (
    <>
      <Case
        title="Legend"
        note="Beside a chart: each entry picks its series out; pressed again, it lets it go."
        layout="stack"
      >
        <div className="w-72">
          <ui.Legend aria-label="Regions">
            {PARTS.map((part) => (
              <ui.LegendItem
                key={part.id}
                color={part.color}
                label={part.label}
                value={part.value}
                detail={part.detail}
                pressed={picked === part.id}
                onPressedChange={(pressed) => setPicked(pressed ? part.id : null)}
              />
            ))}
          </ui.Legend>
        </div>
      </Case>
      <Case title="At rest" note="Nothing picked out: every series drawn alike." layout="stack">
        <div className="w-72">
          <ui.Legend aria-label="Regions at rest">
            {PARTS.map((part) => (
              <ui.LegendItem
                key={part.id}
                color={part.color}
                label={part.label}
                value={part.value}
                detail={part.detail}
                onPressedChange={() => {}}
              />
            ))}
          </ui.Legend>
        </div>
      </Case>
      <Case title="Over a chart" note="In a row, the names alone; each picks its series out.">
        <ui.Legend aria-label="Products" orientation="horizontal">
          {PRODUCTS.map((each) => (
            <ui.LegendItem
              key={each.id}
              color={each.color}
              label={each.label}
              pressed={product === each.id}
              onPressedChange={(pressed) => setProduct(pressed ? each.id : null)}
            />
          ))}
        </ui.Legend>
      </Case>
      <Case title="Names only" note="A legend that only says which colour is which: nothing to press.">
        <ui.Legend aria-label="Regions" orientation="horizontal">
          {PARTS.map((part) => (
            <ui.LegendItem key={part.id} color={part.color} label={part.label} />
          ))}
        </ui.Legend>
      </Case>
    </>
  )
}

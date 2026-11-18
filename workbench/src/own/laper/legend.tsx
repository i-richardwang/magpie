import { useState } from 'react'

import { Swatch } from '../../../../registry/ui/laper/indicator'
import { LegendItem } from '../../../../registry/ui/laper/legend'
import { Case } from '../../demo'

export const title = 'Legend'

const PARTS = [
  { id: 'north', label: 'North', color: 'var(--color-data)', value: '84,210', share: '61%' },
  { id: 'south', label: 'South', color: 'var(--color-info)', value: '41,903', share: '30%' },
  { id: 'west', label: 'West', color: 'var(--color-warning)', value: '12,488', share: '9%' },
]

/** What a legend row shows: the series' swatch and name, its figure, and its share under it. */
function Entry(props: (typeof PARTS)[number]) {
  return (
    <span className="flex items-start gap-2 px-3 py-2">
      <span className="flex h-5 items-center">
        <Swatch color={props.color} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-baseline justify-between gap-3 text-body">
          <span className="truncate">{props.label}</span>
          <span className="font-medium tabular-nums">{props.value}</span>
        </span>
        <span className="text-caption text-ink-2">{props.share}</span>
      </span>
    </span>
  )
}

export default function LegendDemo() {
  const [picked, setPicked] = useState<string | null>('north')
  return (
    <>
      <Case title="Legend" note="Each row picks its series out; pressed again, it lets it go." layout="stack">
        <ul className="grid w-72 gap-1">
          {PARTS.map((part) => (
            <li key={part.id}>
              <LegendItem
                pressed={picked === part.id}
                onPressedChange={(pressed) => setPicked(pressed ? part.id : null)}
              >
                <Entry {...part} />
              </LegendItem>
            </li>
          ))}
        </ul>
      </Case>
      <Case title="At rest" layout="stack">
        <div className="w-72">
          <LegendItem pressed={false} onPressedChange={() => {}}>
            <Entry {...PARTS[1]!} />
          </LegendItem>
        </div>
      </Case>
      <Case title="Pressed" layout="stack">
        <div className="w-72">
          <LegendItem pressed onPressedChange={() => {}}>
            <Entry {...PARTS[0]!} />
          </LegendItem>
        </div>
      </Case>
    </>
  )
}

import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, cycled } from '../demo'

export const title = 'Scroll area'
export const group = 'Data'

const OWNERS = ['Ada Lin', 'Sam Reyes', 'Kim Osei', 'Noor Haddad'] as const
const ACTIVITY = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  who: cycled(OWNERS, index),
  what: `sent Weekly numbers ${24 - index}`,
}))

function Activity({ ui, count }: { ui: Style; count: number }) {
  return (
    <ul className="grid gap-3 pr-3">
      {ACTIVITY.slice(0, count).map((item) => (
        <li key={item.id} className="flex items-center gap-2">
          <ui.Avatar name={item.who} />
          <span className="text-ink">
            {item.who} {item.what}
          </span>
        </li>
      ))}
    </ul>
  )
}

function Growing({ ui }: { ui: Style }) {
  const [count, setCount] = useState(2)
  return (
    <>
      <div className="h-48 rounded-lg border border-line p-3">
        <ui.ScrollArea fade className="h-full">
          <Activity ui={ui} count={count} />
        </ui.ScrollArea>
      </div>
      <div className="flex items-center gap-3">
        <ui.Button onClick={() => setCount(Math.min(count + 3, ACTIVITY.length))} disabled={count === ACTIVITY.length}>
          Add three
        </ui.Button>
        <ui.Button variant="ghost" onClick={() => setCount(2)}>
          Back to two
        </ui.Button>
        <span className="text-caption text-ink-2">{count} entries</span>
      </div>
    </>
  )
}

export default function ScrollAreaDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="With a fade at the edges"
        note="What is cut off fades out as far as there is more past that edge. Tab reaches the viewport while there is more to scroll; the arrow keys scroll it."
        layout="stack"
      >
        <div className="h-56 rounded-lg border border-line p-3">
          <ui.ScrollArea fade className="h-full">
            <Activity ui={ui} count={ACTIVITY.length} />
          </ui.ScrollArea>
        </div>
      </Case>
      <Case title="Without a fade" layout="stack">
        <div className="h-56 rounded-lg border border-line p-3">
          <ui.ScrollArea className="h-full">
            <Activity ui={ui} count={ACTIVITY.length} />
          </ui.ScrollArea>
        </div>
      </Case>
      <Case
        title="From fitting to scrolling"
        note="While everything fits there is no scrollbar and no stop for Tab; add entries until there is more than fits."
        layout="stack"
      >
        <Growing ui={ui} />
      </Case>
      <Case
        title="A maximum height, not a fixed one"
        note="Up to 10rem: shorter content leaves it shorter."
        layout="stack"
      >
        <ui.ScrollArea fade className="max-h-40">
          <Activity ui={ui} count={3} />
        </ui.ScrollArea>
        <ui.ScrollArea fade className="max-h-40">
          <Activity ui={ui} count={12} />
        </ui.ScrollArea>
      </Case>
    </>
  )
}

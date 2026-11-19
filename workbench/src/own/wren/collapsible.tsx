import { CalendarClock } from 'lucide-react'
import { useState } from 'react'

import { Collapsible } from '../../../../registry/ui/wren/collapsible'
import { Case } from '../../demo'

export const title = 'Collapsible'

const RUNS = ['Today 09:12 · 4 min · done', 'Yesterday 09:10 · 5 min · done', 'Monday 09:15 · failed']

export default function CollapsibleDemo() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Case
        title="Closed"
        note="The button as wide as its words, lit under the pointer; its triangle points at them."
        layout="stack"
      >
        <Collapsible summary="Show details" open={open} onOpenChange={setOpen}>
          The section grows from nothing as it opens, its content rising into place as it fades in.
        </Collapsible>
      </Case>
      <Case title="Open, with an icon" note="The triangle turns to point down." layout="stack">
        <Collapsible
          defaultOpen
          summary={
            <>
              <CalendarClock className="size-4 text-ink-3" aria-hidden="true" />
              <span className="text-control font-medium text-ink-2">Runs</span>
            </>
          }
        >
          <ol className="grid gap-1 pt-1">
            {RUNS.map((run) => (
              <li key={run}>{run}</li>
            ))}
          </ol>
        </Collapsible>
      </Case>
    </>
  )
}

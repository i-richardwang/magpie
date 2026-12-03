import { CalendarClock } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../../../../registry/ui/wren/button'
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
          The section grows from nothing as it opens, its content coming down into place as it fades in.
        </Collapsible>
      </Case>
      <Case title="Open, with an icon" note="The triangle turns to point down." layout="stack">
        <Collapsible
          defaultOpen
          summary={
            <>
              <CalendarClock className="size-4 text-ink-3" aria-hidden="true" />
              Runs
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
      <Case
        title="Open, holding controls"
        note="At rest it cuts off nothing it holds, so a control at its edge shows its ring whole; only while it opens or closes is what it holds cut off at its height."
        layout="stack"
      >
        <Collapsible defaultOpen summary="Export">
          <div className="flex flex-wrap gap-2">
            <Button size="sm">Download CSV</Button>
            <Button size="sm" variant="ghost">
              Copy a link
            </Button>
          </div>
        </Collapsible>
      </Case>
    </>
  )
}

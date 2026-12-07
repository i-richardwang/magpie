import { CalendarClock } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../../../../registry/ui/wren/button'
import { Collapsible } from '../../../../registry/ui/wren/collapsible'
import { ScrollArea } from '../../../../registry/ui/wren/scroll-area'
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
        <p className="text-ink-2">A paragraph of running text, to line the button's words up with.</p>
        <Collapsible summary="Show details" open={open} onOpenChange={setOpen}>
          The section grows from nothing as it opens, its content coming down into place as it fades in.
        </Collapsible>
      </Case>
      <Case
        title="Open, with an icon"
        note="The triangle turns to point down; what the section holds starts where the button's icon does, 8px under it."
        layout="stack"
      >
        <Collapsible defaultOpen icon={<CalendarClock />} summary="Runs">
          <ol className="grid gap-1">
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
      <Case
        title="A long summary, and one inside another"
        note="A summary that wraps keeps its triangle at its end; a Collapsible inside another's section lines up with the words above it."
        layout="stack"
      >
        <Collapsible
          defaultOpen
          summary="The settings every report sent from this workspace is signed, dated and filed with"
        >
          <div className="grid gap-2">
            <p>Each report carries the workspace’s name at its foot, and the date it was sent.</p>
            <Collapsible defaultOpen summary="Filing">
              Reports are filed by month, then by team.
            </Collapsible>
          </div>
        </Collapsible>
      </Case>
      <Case
        title="In what cuts off at its edge"
        note="Inside a scrolling area the button's fill stays within it, its words 8px in, and what the section holds starts under them."
        layout="stack"
      >
        <div className="h-40 rounded-lg border border-line">
          <ScrollArea className="h-full">
            <Collapsible defaultOpen summary="Show details">
              The section’s text starts under the button’s words, where nothing leaves its fill room to stand out.
            </Collapsible>
          </ScrollArea>
        </div>
      </Case>
    </>
  )
}

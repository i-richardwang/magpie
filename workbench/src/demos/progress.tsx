import { useEffect, useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Progress'
export const group = 'Status'

const VALUES = [0, 5, 33, 50, 90, 100]
const FILES = 24

/** An upload that runs on a timer, one file a tick, until it is done; a restart begins it again. */
function Running({ ui }: { ui: Style }) {
  const [uploaded, setUploaded] = useState(0)
  useEffect(() => {
    if (uploaded >= FILES) return
    const tick = setTimeout(() => setUploaded(uploaded + 1), 250)
    return () => clearTimeout(tick)
  }, [uploaded])
  return (
    <>
      <div className="grid gap-1">
        <div className="flex justify-between text-caption">
          <span className="text-ink-2">Uploading the quarter’s reports</span>
          <span className="text-ink tabular-nums">
            {uploaded} of {FILES}
          </span>
        </div>
        <ui.Progress aria-label="Uploading the quarter’s reports" value={uploaded} max={FILES} />
      </div>
      <div className="flex items-center gap-3">
        <ui.Button
          onClick={() => {
            setUploaded(0)
          }}
        >
          Restart
        </ui.Button>
        <span className="text-caption text-ink-2">{uploaded === FILES ? 'Done' : 'Running'}</span>
      </div>
    </>
  )
}

export default function ProgressDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Values from start to end" layout="stack">
        {VALUES.map((value) => (
          <div key={value} className="grid gap-1">
            <span className="text-caption text-ink-2">{value}%</span>
            <ui.Progress aria-label={`Importing rows, ${value}%`} value={value} />
          </div>
        ))}
      </Case>
      <Case title="Sizes" note="md unless given; sm under a figure or in a table cell." layout="stack">
        <div className="grid gap-1">
          <span className="text-caption text-ink-2">md</span>
          <ui.Progress aria-label="Sending the report" value={40} size="md" />
        </div>
        <div className="grid gap-1">
          <span className="text-caption text-ink-2">sm</span>
          <ui.Progress aria-label="Sending the report" value={40} size="sm" />
        </div>
      </Case>
      <Case title="Running" note="Driven by a timer, one file every quarter second." layout="stack">
        <Running ui={ui} />
      </Case>
      <Case title="A range of its own" note="Step 3 of 7, given min 1 and max 7." layout="stack">
        <ui.Progress aria-label="Running the export, step 3 of 7" value={3} min={1} max={7} />
      </Case>
      <Case title="Placed by a width" note="Given w-40, beside its count.">
        <ui.Progress aria-label="Rows imported" value={62} size="sm" className="w-40" />
        <span className="text-caption text-ink-2 tabular-nums">620 of 1,000 rows</span>
      </Case>
    </>
  )
}

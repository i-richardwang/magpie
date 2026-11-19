import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Spinner'
export const group = 'Status'

function Loading({ ui }: { ui: Style }) {
  const [loading, setLoading] = useState(true)
  return (
    <>
      <div aria-busy={loading} className="flex h-32 items-center justify-center rounded-lg border border-line">
        {loading ? <ui.Spinner size="lg" aria-label="Loading reports" /> : <p className="text-ink">12 reports</p>}
      </div>
      <div className="flex items-center gap-3">
        <ui.Button onClick={() => setLoading(!loading)}>{loading ? 'Finish loading' : 'Load again'}</ui.Button>
        <span className="text-caption text-ink-2">{loading ? 'Loading' : 'Loaded'}</span>
      </div>
    </>
  )
}

export default function SpinnerDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Sizes" note="md unless given.">
        <ui.Spinner size="sm" />
        <ui.Spinner size="md" />
        <ui.Spinner size="lg" />
      </Case>
      <Case
        title="Where it sits"
        note="Unnamed, it is hidden from assistive technology, as what is around it says the work is under way."
        layout="stack"
      >
        <span className="flex items-center gap-2 text-caption text-ink-2">
          <ui.Spinner size="sm" />
          Saving
        </span>
        <span className="flex items-center gap-2 text-ink">
          <ui.Spinner />
          Looking for reports that match
        </span>
      </Case>
      <Case
        title="Named, on its own in a panel"
        note="Given an aria-label, it is said as a progress bar with no end, by that name."
        layout="stack"
      >
        <Loading ui={ui} />
      </Case>
    </>
  )
}

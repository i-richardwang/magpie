import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Skeleton'
export const group = 'Data'

/** A card of a report, or the skeleton of one in its place. */
function ReportCard({ ui, loading }: { ui: Style; loading: boolean }) {
  if (loading) {
    return (
      <div className="grid gap-3 rounded-lg border border-line p-4">
        <div className="flex items-center gap-3">
          <ui.Skeleton className="size-8" />
          <ui.Skeleton className="h-4 w-32" />
        </div>
        <ui.Skeleton className="h-4 w-full" />
        <ui.Skeleton className="h-4 w-3/4" />
      </div>
    )
  }
  return (
    <div className="grid gap-3 rounded-lg border border-line p-4">
      <div className="flex items-center gap-3">
        <ui.Avatar name="Ada Lin" />
        <span className="text-ink">Ada Lin</span>
      </div>
      <p className="text-ink">Weekly numbers went out to 128 readers in Design and Sales.</p>
    </div>
  )
}

function Arriving({ ui }: { ui: Style }) {
  const [loading, setLoading] = useState(true)
  return (
    <>
      <div aria-busy={loading}>
        <ReportCard ui={ui} loading={loading} />
      </div>
      <div className="flex items-center gap-3">
        <ui.Button onClick={() => setLoading(!loading)}>{loading ? 'Show the content' : 'Load again'}</ui.Button>
        <span className="text-caption text-ink-2">{loading ? 'Loading' : 'Loaded'}</span>
      </div>
    </>
  )
}

export default function SkeletonDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Sized by className"
        note="It has no size of its own: each is the size of what it stands for."
        layout="stack"
      >
        <ui.Skeleton className="h-6 w-48" />
        <ui.Skeleton className="h-4 w-full" />
        <ui.Skeleton className="h-4 w-2/3" />
        <ui.Skeleton className="h-24 w-full" />
      </Case>
      <Case
        title="Standing for a mark, a button, a field"
        note="Its corners are the style's: the contract offers no round placeholder for an avatar."
      >
        <ui.Skeleton className="size-10" />
        <ui.Skeleton className="h-8 w-24" />
        <ui.Skeleton className="h-9 w-64" />
      </Case>
      <Case
        title="Where the content arrives"
        note="The region is aria-busy while the placeholders stand in it."
        layout="stack"
      >
        <Arriving ui={ui} />
      </Case>
    </>
  )
}

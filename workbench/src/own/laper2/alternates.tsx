import { useState } from 'react'

import { Alternates } from '../../../../registry/ui/laper2/alternates'
import { Segmented } from '../../../../registry/ui/laper2/segmented'
import { Case } from '../../demo'

export const title = 'Alternates'

type View = 'short' | 'long'

export default function AlternatesDemo() {
  const [shown, setShown] = useState<View>('short')
  return (
    <Case
      title="Views taking one place by turns"
      note="The place is as tall as the longer view, so the line under it stays put as the view changes."
      layout="stack"
    >
      <Segmented
        aria-label="View"
        value={shown}
        onValueChange={setShown}
        options={[
          { value: 'short', label: 'Short' },
          { value: 'long', label: 'Long' },
        ]}
      />
      <Alternates
        shown={shown}
        views={{
          short: <p className="text-caption">One line.</p>,
          long: (
            <div className="flex flex-col gap-2 text-caption">
              <p>The first of three lines.</p>
              <p>The second of three lines.</p>
              <p>The third of three lines.</p>
            </div>
          ),
        }}
      />
      <p className="border-t border-line pt-4 text-caption text-ink-2">This line does not move.</p>
    </Case>
  )
}

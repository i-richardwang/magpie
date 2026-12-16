import { Code, Eye } from 'lucide-react'
import { useState } from 'react'

import { Toggle, ToggleGroup } from '../../../../registry/ui/laper2/toggle-group'
import { Case } from '../../demo'

export const title = 'ToggleGroup looks'

const STATES = ['All', 'Running', 'Done', 'Failed'] as const

const CHANNELS = ['Email digest', 'Push notifications', 'Weekly summary', 'Mentions only'] as const

function View() {
  const [value, setValue] = useState(['preview'])
  return (
    <ToggleGroup aria-label="View" value={value} onValueChange={setValue} variant="segmented">
      <Toggle value="preview" label="Preview" icon={<Eye />} />
      <Toggle value="source" label="Source" icon={<Code />} />
    </ToggleGroup>
  )
}

function States() {
  const [value, setValue] = useState<string[]>(['Running', 'Failed'])
  return (
    <ToggleGroup aria-label="States" value={value} onValueChange={setValue} multiple variant="segmented">
      {STATES.map((state) => (
        <Toggle key={state} value={state} label={state} />
      ))}
    </ToggleGroup>
  )
}

/** Four long labels in a column narrower than they are, two on. */
function Channels() {
  const [value, setValue] = useState<string[]>(['Email digest', 'Mentions only'])
  return (
    <div className="w-64">
      <ToggleGroup aria-label="Channels" value={value} onValueChange={setValue} multiple variant="segmented">
        {CHANNELS.map((channel) => (
          <Toggle key={channel} value={channel} label={channel} />
        ))}
      </ToggleGroup>
    </div>
  )
}

export default function ToggleGroupLooksDemo() {
  return (
    <>
      <Case
        title="Segmented"
        note="As Laper's records filter: the toggles in a sunken well, the one on lifted on its plaque."
        layout="stack"
      >
        <View />
      </Case>
      <Case title="Segmented, several on" note="Each one on lifted on its own plaque." layout="stack">
        <States />
      </Case>
      <Case
        title="Segmented, long labels, more than fit"
        note="In a column narrower than the toggles, the well scrolls sideways and keeps every label whole."
        layout="stack"
      >
        <Channels />
      </Case>
    </>
  )
}

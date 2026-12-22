import { Bug, Lightbulb } from 'lucide-react'
import { useState } from 'react'

import { Toggle, ToggleGroup } from '../../../../registry/ui/cromma/toggle-group'
import { Case } from '../../demo'

export const title = 'ToggleGroup, chips'

const STATES = ['Running', 'Done', 'Failed', 'Stopped by its owner', 'Waiting for approval'] as const

function Kinds() {
  const [value, setValue] = useState(['bug'])
  return (
    <ToggleGroup aria-label="Kind" value={value} onValueChange={setValue} variant="chips">
      <Toggle value="bug" label="Bug" icon={<Bug />} />
      <Toggle value="idea" label="Idea" icon={<Lightbulb />} />
      <Toggle value="question" label="Question" disabled />
    </ToggleGroup>
  )
}

function States() {
  const [value, setValue] = useState<string[]>(['Running', 'Failed'])
  return (
    <ToggleGroup aria-label="States" value={value} onValueChange={setValue} multiple variant="chips">
      {STATES.map((state) => (
        <Toggle key={state} value={state} label={state} />
      ))}
    </ToggleGroup>
  )
}

export default function ToggleGroupLooksDemo() {
  return (
    <>
      <Case title="Chips" note="Edged toggles over a list they filter, one on at a time." layout="stack">
        <Kinds />
      </Case>
      <Case title="Chips, several on" note="Any number on at once." layout="stack">
        <States />
      </Case>
      <Case title="Chips, more than fit" note="The row scrolls sideways and keeps every label whole." layout="stack">
        <div className="w-64">
          <States />
        </div>
      </Case>
    </>
  )
}

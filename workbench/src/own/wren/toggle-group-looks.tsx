import { Code, Eye } from 'lucide-react'
import { useState } from 'react'

import { Toggle, ToggleGroup } from '../../../../registry/ui/wren/toggle-group'
import { Case } from '../../demo'

export const title = 'Toggle group looks'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

function View(props: { size?: 'sm' | 'md'; variant?: 'outlined' | 'borderless' }) {
  const [value, setValue] = useState(['preview'])
  return (
    <ToggleGroup aria-label="View" value={value} onValueChange={setValue} size={props.size} variant={props.variant}>
      <Toggle value="preview" label="Preview" icon={<Eye />} />
      <Toggle value="source" label="Source" icon={<Code />} />
    </ToggleGroup>
  )
}

function Days(props: { size?: 'sm' | 'md'; variant?: 'outlined' | 'segmented' }) {
  const [value, setValue] = useState<string[]>(['Wed', 'Fri'])
  return (
    <ToggleGroup
      aria-label="Days"
      value={value}
      onValueChange={setValue}
      multiple
      size={props.size}
      variant={props.variant}
    >
      {DAYS.map((day) => (
        <Toggle key={day} value={day} label={day} />
      ))}
    </ToggleGroup>
  )
}

export default function ToggleGroupLooksDemo() {
  return (
    <>
      <Case title="Small" note="24px toggles, for a toolbar." layout="stack">
        <View size="sm" />
      </Case>
      <Case title="Borderless" note="Apart, with no edge round them." layout="stack">
        <View variant="borderless" />
      </Case>
      <Case
        title="Several on, small"
        note="On a Segmented's track, as a group where several may be on is drawn unless told otherwise."
        layout="stack"
      >
        <Days size="sm" />
      </Case>
      <Case title="Several on, outlined" layout="stack">
        <Days variant="outlined" />
      </Case>
    </>
  )
}

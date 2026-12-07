import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon } from '../demo'

export const title = 'ToggleGroup'
export const group = 'Choices'

const Eye = () => (
  <Icon d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0">
    <circle cx="12" cy="12" r="3" />
  </Icon>
)
const Code = () => <Icon d="m16 18 6-6-6-6M8 6l-6 6 6 6" strokeLinejoin="round" />

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

const MARKS = [
  { value: 'comments', label: 'Resolved comments' },
  { value: 'suggestions', label: 'Suggested edits' },
  { value: 'formatting', label: 'Formatting marks' },
  { value: 'count', label: 'Word count' },
  { value: 'numbers', label: 'Line numbers' },
] as const

/** A group whose value is held here, opening on `start`, with what is on shown under it. */
function Held<Value extends string>(props: {
  ui: Style
  label: string
  start: Value[]
  multiple?: boolean
  disabled?: boolean
  children: React.ReactNode
}) {
  const { ui, label, multiple, disabled, children } = props
  const [value, setValue] = useState<Value[]>(props.start)
  return (
    <div className="grid justify-items-start gap-2">
      <ui.ToggleGroup<Value>
        aria-label={label}
        value={value}
        onValueChange={setValue}
        multiple={multiple}
        disabled={disabled}
      >
        {children}
      </ui.ToggleGroup>
      <p className="text-caption text-ink-2">On: {value.length > 0 ? value.join(', ') : 'none'}</p>
    </div>
  )
}

export default function ToggleGroupDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="One on at a time"
        note="One stop for Tab; the arrow keys move between the toggles and press none. Pressing the one that is on turns it off."
        layout="stack"
      >
        <Held ui={ui} label="View" start={['preview']}>
          <ui.Toggle value="preview" label="Preview" icon={<Eye />} />
          <ui.Toggle value="source" label="Source" icon={<Code />} />
        </Held>
      </Case>
      <Case title="None on" layout="stack">
        <Held<string> ui={ui} label="Shown" start={[]}>
          <ui.Toggle value="preview" label="Preview" icon={<Eye />} />
          <ui.Toggle value="source" label="Source" icon={<Code />} />
        </Held>
      </Case>
      <Case title="A toggle disabled" note="It keeps the state it has; the arrow keys pass over it." layout="stack">
        <Held ui={ui} label="Letter" start={['b']}>
          <ui.Toggle value="a" label="Alpha" />
          <ui.Toggle value="b" label="Beta" disabled />
          <ui.Toggle value="gamma" label="Gamma" />
        </Held>
      </Case>
      <Case title="The group disabled" note="None can be pressed, and each keeps the state it has." layout="stack">
        <Held ui={ui} label="View" start={['preview']} disabled>
          <ui.Toggle value="preview" label="Preview" icon={<Eye />} />
          <ui.Toggle value="source" label="Source" icon={<Code />} />
        </Held>
      </Case>
      <Case title="Several on" note="Each turns on and off on its own; all may be off." layout="stack">
        <Held ui={ui} label="Days" start={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} multiple>
          {DAYS.map((day) => (
            <ui.Toggle key={day} value={day} label={day} />
          ))}
        </Held>
      </Case>
      <Case
        title="Long labels, more than fit"
        note="Five toggles in a column narrower than they are: one on at a time, then several on."
        layout="stack"
      >
        <div className="grid w-72 gap-4">
          <Held ui={ui} label="Shown in the margin" start={['suggestions']}>
            {MARKS.map((mark) => (
              <ui.Toggle key={mark.value} value={mark.value} label={mark.label} />
            ))}
          </Held>
          <Held ui={ui} label="Shown in the text" start={['comments', 'count']} multiple>
            {MARKS.map((mark) => (
              <ui.Toggle key={mark.value} value={mark.value} label={mark.label} />
            ))}
          </Held>
        </div>
      </Case>
    </>
  )
}

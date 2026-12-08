import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'DatePicker'
export const group = 'Forms'

/** A picker holding its own day, as a form's field does, the day shown under it. */
function Held(
  props: { ui: Style; initial: string | null; label: string } & Partial<React.ComponentProps<Style['DatePicker']>>,
) {
  const { ui, initial, label, ...rest } = props
  const [value, setValue] = useState(initial)
  return (
    <div className="grid gap-2">
      <ui.DatePicker aria-label={label} value={value} onValueChange={setValue} className="w-60" {...rest} />
      <span className="text-caption text-ink-2">{value ?? 'No day chosen'}</span>
    </div>
  )
}

export default function DatePickerDemo({ ui }: { ui: Style }) {
  const [shoot, setShoot] = useState<string | null>(null)
  return (
    <>
      <Case title="A day chosen" note="Pressed, it opens on the day chosen, the focus on it.">
        <Held ui={ui} label="Shoot day" initial="2026-11-12" />
      </Case>
      <Case
        title="A month of four weeks"
        note="February 2026 is shown in six weeks, as every month is, the days either side filling them: stepping through the months moves neither the steps nor the card, opened under the field or over it, and a day of March pressed is chosen where it stands."
      >
        <Held ui={ui} label="Invoice day" initial="2026-02-12" />
      </Case>
      <Case title="Nothing chosen" note="The placeholder; it opens on today, marked as today.">
        <Held ui={ui} label="Scouting day" initial={null} />
        <Held ui={ui} label="Wrap day" initial={null} placeholder="Choose the last day" />
      </Case>
      <Case
        title="Clearable"
        note="Emptied by its clear, or by Backspace or Delete on the field; the calendar's Today chooses today."
      >
        <Held ui={ui} label="Delivery day" initial="2026-11-12" clearable />
      </Case>
      <Case title="Within bounds" note="Only 9 to 25 November may be chosen; the keys stop at the bounds.">
        <Held ui={ui} label="Shoot day" initial="2026-11-12" min="2026-11-09" max="2026-11-25" />
      </Case>
      <Case
        title="Narrow"
        note="The day and the placeholder are cut short, the calendar beside them kept whole. The clear takes the calendar's place under the pointer, or, where a style keeps it in the card, stands under the month there."
      >
        <Held ui={ui} label="Delivery day" initial="2026-11-12" clearable className="w-28" />
        <Held ui={ui} label="Return day" initial={null} placeholder="Choose the day it comes back" className="w-40" />
      </Case>
      <Case title="Disabled">
        <ui.DatePicker aria-label="Locked day" defaultValue="2026-11-12" disabled className="w-60" />
        <ui.DatePicker aria-label="Locked day, none chosen" disabled className="w-60" />
      </Case>
      <Case
        title="In a field"
        note="Named by the label; checked as it is left, and put right once a day is chosen."
        layout="stack"
      >
        <ui.Field
          label="Shoot day"
          hint="The first day on location"
          validate={(value) => (value ? null : 'Choose the first day on location')}
        >
          <ui.DatePicker value={shoot} onValueChange={setShoot} name="shoot" className="w-60" />
        </ui.Field>
        <ui.Field label="Wrap day" error="Wrap comes after the first shoot day">
          <ui.DatePicker defaultValue="2026-11-02" className="w-60" />
        </ui.Field>
      </Case>
    </>
  )
}

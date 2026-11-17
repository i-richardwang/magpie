import { useState } from 'react'

import type { PopoverAlign, PopoverSide } from '../../../registry/ui/contract/popover'
import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Popover'
export const group = 'Overlays'

const PERIODS = ['week', 'month', 'quarter'] as const

const SIDES: ReadonlyArray<PopoverSide> = ['top', 'right', 'bottom', 'left']
const ALIGNS: ReadonlyArray<PopoverAlign> = ['start', 'center', 'end']

function Filters({ ui }: { ui: Style }) {
  const [owner, setOwner] = useState('')
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('week')
  const [sentOnly, setSentOnly] = useState(true)
  return (
    <>
      <ui.Popover aria-label="Filters" trigger={<ui.Button>Filters</ui.Button>}>
        <div className="grid w-64 gap-4">
          <ui.Field label="Owner">
            <ui.Input placeholder="Ada Lin" value={owner} onValueChange={setOwner} />
          </ui.Field>
          <ui.Segmented
            aria-label="Period"
            block
            value={period}
            onValueChange={(value) => setPeriod(PERIODS.find((known) => known === value) ?? 'week')}
            options={[
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
              { value: 'quarter', label: 'Quarter' },
            ]}
          />
          <ui.Field label="Sent copies only">
            <ui.Switch checked={sentOnly} onCheckedChange={setSentOnly} />
          </ui.Field>
        </div>
      </ui.Popover>
      <p className="text-caption text-ink-2">
        {owner || 'Anyone'}, this {period}, {sentOnly ? 'sent copies only' : 'drafts too'}
      </p>
    </>
  )
}

export default function PopoverDemo({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Case
        title="A few controls"
        note="Focus moves to the first field as it opens; what changes takes effect at once. Escape, a press outside or the button again close it, and focus returns to the button."
      >
        <Filters ui={ui} />
      </Case>
      <Case title="Sides" note="Each opens on its side, and turns to the other where the window ends too soon.">
        {SIDES.map((side) => (
          <ui.Popover
            key={side}
            aria-label={`Opened on the ${side}`}
            side={side}
            trigger={<ui.Button>{side}</ui.Button>}
          >
            <p className="max-w-56">Sent every Monday to the Sales team.</p>
          </ui.Popover>
        ))}
      </Case>
      <Case title="Alignments" note="Along the side it opens on, it lines up with the button's start, middle or end.">
        {ALIGNS.map((align) => (
          <ui.Popover
            key={align}
            aria-label={`Lined up at the ${align}`}
            align={align}
            trigger={<ui.Button>{`Lined up: ${align}`}</ui.Button>}
          >
            <p className="w-72">Sam Reyes looks after this report, and Kim Osei checks it each Friday.</p>
          </ui.Popover>
        ))}
      </Case>
      <Case title="Held by the app" note="The page keeps whether it is open, and hears each opening and closing.">
        <ui.Popover
          aria-label="Who sees it"
          open={open}
          onOpenChange={setOpen}
          trigger={<ui.Button>Who sees it</ui.Button>}
        >
          <p className="max-w-64">The Design and Sales teams, and anyone they share it with.</p>
        </ui.Popover>
        <p className="text-caption text-ink-2">{open ? 'Open' : 'Closed'}</p>
      </Case>
    </>
  )
}

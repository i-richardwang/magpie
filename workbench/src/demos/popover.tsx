import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { Align, Side } from '../../../registry/ui/contract/placement'
import { Case, Icon } from '../demo'

export const title = 'Popover'
export const group = 'Overlays'

type Period = 'week' | 'month' | 'quarter'
type Shown = 'all' | 'sent' | 'drafts'

const SIDES: ReadonlyArray<Side> = ['top', 'right', 'bottom', 'left']
const ALIGNS: ReadonlyArray<Align> = ['start', 'center', 'end']

const PERIODS = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'This quarter' },
] as const

/** Two sliders on their rails: how a list is shown. */
const Sliders = () => (
  <Icon>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Icon>
)

/** What a part of a popover is about: small, grey, before or over its controls. */
function PartName({ children }: { children: string }) {
  return <span className="text-caption font-medium text-ink-2">{children}</span>
}

/** How a list is shown, set from a button at the end of its page's header, each change taking effect at once. */
function Display({ ui }: { ui: Style }) {
  const [period, setPeriod] = useState<Period>('week')
  const [shown, setShown] = useState<Shown>('all')
  return (
    <div className="flex w-full items-center justify-between gap-4">
      <p className="text-caption text-ink-2">
        {PERIODS.find((option) => option.value === period)?.label}, {shown === 'all' ? 'every copy' : `${shown} only`}
      </p>
      <ui.Popover
        aria-label="Display"
        trigger={
          <ui.Button size="sm" icon={<Sliders />}>
            Display
          </ui.Button>
        }
      >
        <div className="flex items-center gap-2">
          <span className="w-20 shrink-0">
            <PartName>Period</PartName>
          </span>
          <ui.Select aria-label="Period" size="sm" value={period} onValueChange={setPeriod} options={PERIODS} />
        </div>
        <div className="grid min-w-56 gap-2">
          <PartName>Copies</PartName>
          <ui.Segmented
            aria-label="Copies"
            block
            value={shown}
            onValueChange={setShown}
            options={[
              { value: 'all', label: 'All' },
              { value: 'sent', label: 'Sent' },
              { value: 'drafts', label: 'Drafts' },
            ]}
          />
        </div>
        <div className="flex justify-end">
          <ui.Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setPeriod('week')
              setShown('all')
            }}
          >
            Reset
          </ui.Button>
        </div>
      </ui.Popover>
    </div>
  )
}

export default function PopoverDemo({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Case
        title="A few controls"
        note="Each part it is given set apart from the next, lined up with the button as the style's own popovers are, where the page says nothing. Focus moves to the first control as it opens; what changes takes effect at once. Escape, a press outside or the button again close it, and focus returns to the button."
      >
        <Display ui={ui} />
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

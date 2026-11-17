import { useState } from 'react'

import type { MenuAlign, MenuSide } from '../../../registry/ui/contract/menu'
import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Menu'
export const group = 'Overlays'

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const Pencil = () => icon('M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4')
const Copy = () => icon('M8 8h12v12H8zM4 16V4h12')
const Send = () => icon('M4 12l16-8-6 16-3-7-7-1z')
const Trash = () => icon('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3')
const Arrow = () => icon('M5 12h14M13 6l6 6-6 6')
const Dots = () => icon('M5 12h.01M12 12h.01M19 12h.01')

const REPORTS = [
  'Weekly sales',
  'Monthly sales',
  'Design reviews',
  'Support tickets',
  'Open orders',
  'Late invoices',
  'New customers',
  'Lost customers',
  'Refunds',
  'Stock levels',
  'Returns by region',
  'Hours by team',
  'Hiring',
  'Leave taken',
  'Travel spend',
  'Software spend',
  'Office costs',
  'Survey answers',
  'Page visits',
  'Sign-ups',
]

const PLACES: ReadonlyArray<{ side: MenuSide; align: MenuAlign }> = [
  { side: 'bottom', align: 'start' },
  { side: 'bottom', align: 'end' },
  { side: 'top', align: 'center' },
  { side: 'right', align: 'start' },
  { side: 'left', align: 'start' },
]

export default function MenuDemo({ ui }: { ui: Style }) {
  const [chosen, setChosen] = useState('nothing yet')
  const [open, setOpen] = useState(false)
  return (
    <>
      <Case
        title="Rows of every kind"
        note="The arrow keys move through the rows, reaching the disabled one; typing a row's first letters goes to it; Enter chooses; Escape closes it and focus returns to the button."
      >
        <ui.Menu trigger={<ui.Button>Report</ui.Button>}>
          <ui.MenuItem onClick={() => setChosen('Rename')}>Rename</ui.MenuItem>
          <ui.MenuItem onClick={() => setChosen('Duplicate')}>Duplicate</ui.MenuItem>
          <ui.MenuItem disabled onClick={() => setChosen('Send now')}>
            Send now
          </ui.MenuItem>
          <ui.MenuSeparator />
          <ui.MenuLink href="#/button">Go to the Button page</ui.MenuLink>
          <ui.MenuSeparator />
          <ui.MenuItem variant="danger" onClick={() => setChosen('Delete')}>
            Delete
          </ui.MenuItem>
        </ui.Menu>
        <ui.Menu trigger={<ui.Button>With icons</ui.Button>}>
          <ui.MenuItem icon={<Pencil />} onClick={() => setChosen('Rename')}>
            Rename
          </ui.MenuItem>
          <ui.MenuItem icon={<Copy />} onClick={() => setChosen('Duplicate')}>
            Duplicate
          </ui.MenuItem>
          <ui.MenuItem icon={<Send />} disabled onClick={() => setChosen('Send now')}>
            Send now
          </ui.MenuItem>
          <ui.MenuSeparator />
          <ui.MenuLink icon={<Arrow />} href="#/button">
            Go to the Button page
          </ui.MenuLink>
          <ui.MenuSeparator />
          <ui.MenuItem icon={<Trash />} variant="danger" onClick={() => setChosen('Delete')}>
            Delete
          </ui.MenuItem>
        </ui.Menu>
        <p className="text-caption text-ink-2">Chosen: {chosen}</p>
      </Case>
      <Case title="From an icon alone" note="The button is named by its aria-label, and says it opens a menu.">
        <ui.Menu
          align="end"
          trigger={<ui.Button variant="ghost" aria-label="More about Weekly sales" icon={<Dots />} />}
        >
          <ui.MenuItem onClick={() => setChosen('Rename')}>Rename</ui.MenuItem>
          <ui.MenuItem onClick={() => setChosen('Duplicate')}>Duplicate</ui.MenuItem>
          <ui.MenuSeparator />
          <ui.MenuItem variant="danger" onClick={() => setChosen('Delete')}>
            Delete
          </ui.MenuItem>
        </ui.Menu>
      </Case>
      <Case
        title="Sides and alignment"
        note="Each opens on its side, and turns to the other where the window ends too soon."
      >
        {PLACES.map(({ side, align }) => (
          <ui.Menu
            key={`${side}-${align}`}
            side={side}
            align={align}
            trigger={<ui.Button>{`${side}, ${align}`}</ui.Button>}
          >
            <ui.MenuItem onClick={() => setChosen('Rename')}>Rename</ui.MenuItem>
            <ui.MenuItem onClick={() => setChosen('Duplicate')}>Duplicate</ui.MenuItem>
          </ui.Menu>
        ))}
      </Case>
      <Case title="Held by the app" note="The page keeps whether it is open, and hears each opening and closing.">
        <ui.Menu open={open} onOpenChange={setOpen} trigger={<ui.Button>Share</ui.Button>}>
          <ui.MenuItem onClick={() => setChosen('Share with Design')}>With Design</ui.MenuItem>
          <ui.MenuItem onClick={() => setChosen('Share with Sales')}>With Sales</ui.MenuItem>
        </ui.Menu>
        <p className="text-caption text-ink-2">{open ? 'Open' : 'Closed'}</p>
      </Case>
      <Case title="Long" note="It fits the window and scrolls; typing a report's first letters goes to it.">
        <ui.Menu trigger={<ui.Button>Open a report</ui.Button>}>
          {REPORTS.map((report) => (
            <ui.MenuItem key={report} onClick={() => setChosen(report)}>
              {report}
            </ui.MenuItem>
          ))}
        </ui.Menu>
      </Case>
    </>
  )
}

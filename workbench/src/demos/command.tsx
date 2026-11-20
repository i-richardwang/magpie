import { Link } from '@tanstack/react-router'
import { useState } from 'react'

import type { CommandGroup } from '../../../registry/ui/contract/command'
import { useCommandShortcut } from '../../../registry/ui/contract/command'
import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon, useSlowSearch } from '../demo'
import { Frame } from '../frame'

export const title = 'CommandPalette'
export const group = 'Overlays'

/** What there is to find, of two kinds, as an app's palette would search them. */
const THINGS = [
  {
    kind: 'Guides',
    id: 'start',
    title: 'Quick start: a first report',
    description: 'Make a report from a template and send it.',
  },
  {
    kind: 'Guides',
    id: 'schedule',
    title: 'Schedule a report',
    description: 'Send a report every week, to whom it concerns.',
  },
  { kind: 'Guides', id: 'share', title: 'Share a report', description: 'Give someone a link that opens it read-only.' },
  { kind: 'Reports', id: 'weekly', title: 'Weekly sales', description: 'Sent every Monday to the Sales team.' },
  { kind: 'Reports', id: 'monthly', title: 'Monthly report card' },
  { kind: 'Reports', id: 'support', title: 'Support queue', description: 'Open tickets by age.' },
]

const Book = () => (
  <Icon
    d="M12 5v16M20 19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4a5 5 0 0 0-4 2 5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"
    strokeLinejoin="round"
  />
)
const Document = () => (
  <Icon
    d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2zM14 2v5a1 1 0 0 0 1 1h5M10 9H8M16 13H8M16 17H8"
    strokeLinejoin="round"
  />
)
/** What stands for each kind of result, where the palette shows it. */
const ICONS: Record<string, React.ReactNode> = { Guides: <Book />, Reports: <Document /> }

/**
 * What a term finds: a group of each kind that found anything, each result the frame's
 * router's link to its page, led by its kind's icon where `icons`.
 */
const finder =
  (icons: boolean) =>
  (term: string): CommandGroup[] => {
    const words = term.toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length === 0) return []
    return ['Guides', 'Reports']
      .map((kind) => ({
        key: kind,
        label: kind,
        items: THINGS.filter(
          (each) =>
            each.kind === kind &&
            words.every((word) => `${each.title} ${each.description ?? ''}`.toLowerCase().includes(word)),
        ).map((each) => ({
          key: each.id,
          title: each.title,
          description: each.description,
          render: <Link to={`/${each.id}`} />,
          icon: icons ? ICONS[kind] : undefined,
        })),
      }))
      .filter((group) => group.items.length > 0)
  }

const FIND = finder(false)
const FIND_WITH_ICONS = finder(true)

/** The palette, opened from the sidebar's search, or by Cmd+K (Ctrl+K) where `shortcut`. */
function Palette({
  ui,
  delay,
  label,
  shortcut = false,
  icons = false,
}: {
  ui: Style
  delay: number
  label: string
  shortcut?: boolean
  icons?: boolean
}) {
  const [open, setOpen] = useState(false)
  const { term, found, searching, search } = useSlowSearch(icons ? FIND_WITH_ICONS : FIND, delay)
  useCommandShortcut(() => {
    if (shortcut) setOpen((was) => !was)
  })
  return (
    <div className="w-60">
      <ui.SidebarSearch label={label} onClick={() => setOpen(true)} />
      <ui.CommandPalette
        aria-label={label}
        open={open}
        onOpenChange={setOpen}
        onClosed={() => search('')}
        term={term}
        onTermChange={search}
        groups={[...found]}
        searching={searching}
        placeholder="Search guides and reports"
        hint="Type to search"
        empty="Nothing matches that"
      />
    </div>
  )
}

export default function CommandDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Opened from its button"
        note="Its results answered at once. Cmd+K (Ctrl+K) opens this one too. A result opens its page; with Cmd or Ctrl, in a new tab."
      >
        <Frame initial="/" shell={() => <Palette ui={ui} delay={0} label="Search" shortcut />} />
      </Case>
      <Case
        title="Answered slowly, as a server would"
        note="Placeholder rows while the answer is on its way, what was found last kept until it comes."
      >
        <Frame initial="/" shell={() => <Palette ui={ui} delay={900} label="Search slowly" />} />
      </Case>
      <Case title="Each result led by an icon" note="The icon says what kind of thing the result is.">
        <Frame initial="/" shell={() => <Palette ui={ui} delay={0} label="Search with icons" icons />} />
      </Case>
    </>
  )
}

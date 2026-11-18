import { useState } from 'react'

import type { CommandGroup } from '../../../../registry/ui/laper/command'
import { CommandPalette, useCommandShortcut } from '../../../../registry/ui/laper/command'
import { SidebarSearch } from '../../../../registry/ui/laper/shell'
import { Case, useSlowSearch } from '../../demo'
import { Frame } from '../../frame'

export const title = 'Command palette'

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
  { kind: 'Reports', id: 'monthly', title: 'Monthly report card', description: null },
  { kind: 'Reports', id: 'support', title: 'Support queue', description: 'Open tickets by age.' },
]

const find = (term: string): CommandGroup[] => {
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
        link: { to: `/${each.id}` },
      })),
    }))
    .filter((group) => group.items.length > 0)
}

function Palette({ delay, label }: { delay: number; label: string }) {
  const [open, setOpen] = useState(false)
  const { term, found, searching, search } = useSlowSearch(find, delay)
  return (
    <div className="w-60">
      <SidebarSearch label={label} onClick={() => setOpen(true)} />
      <CommandPalette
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

/** Cmd+K (Ctrl+K) anywhere on the page opens this one. */
function WithShortcut() {
  const [open, setOpen] = useState(false)
  const { term, found, searching, search } = useSlowSearch(find, 600)
  useCommandShortcut(() => setOpen((was) => !was))
  return (
    <CommandPalette
      aria-label="Search everything"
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
  )
}

export default function CommandDemo() {
  return (
    <>
      <Case
        title="Opened from its button"
        note="Its results answered at once. Cmd+K (Ctrl+K) opens it too. A result opens its page; with Cmd or Ctrl, in a new tab."
      >
        <Frame initial="/" shell={() => <Palette delay={0} label="Search" />} />
        <Frame initial="/" shell={WithShortcut} />
      </Case>
      <Case
        title="Answered slowly, as a server would"
        note="Skeleton rows while the first results are on their way; then what was found last stays, faded, until the next come."
      >
        <Frame initial="/" shell={() => <Palette delay={900} label="Search slowly" />} />
      </Case>
    </>
  )
}

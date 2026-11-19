import { BookOpen, FileText } from 'lucide-react'
import { useState } from 'react'

import type { CommandGroup } from '../../../../registry/ui/contract/command'
import type { WrenCommandItem } from '../../../../registry/ui/wren/command'
import { CommandPalette } from '../../../../registry/ui/wren/command'
import { SidebarSearch } from '../../../../registry/ui/wren/shell'
import { Case } from '../../demo'

export const title = 'Command palette with icons'

/** What there is to find, each kind with its icon. */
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
]

const ICONS: Record<string, React.ReactNode> = { Guides: <BookOpen size={16} />, Reports: <FileText size={16} /> }

const find = (term: string): CommandGroup<WrenCommandItem>[] => {
  const word = term.trim().toLowerCase()
  if (!word) return []
  return ['Guides', 'Reports']
    .map((kind) => ({
      key: kind,
      label: kind,
      items: THINGS.filter(
        (each) => each.kind === kind && `${each.title} ${each.description ?? ''}`.toLowerCase().includes(word),
      ).map((each) => ({
        key: each.id,
        title: each.title,
        description: each.description,
        href: `#/command-icons?open=${each.id}`,
        icon: ICONS[kind],
      })),
    }))
    .filter((group) => group.items.length > 0)
}

export default function CommandIconsDemo() {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  return (
    <Case title="Each result led by an icon" note="The icon says what kind of thing the result is, 16px in a 20px box.">
      <div className="w-60">
        <SidebarSearch label="Search" onClick={() => setOpen(true)} />
        <CommandPalette
          aria-label="Search"
          open={open}
          onOpenChange={setOpen}
          onClosed={() => setTerm('')}
          term={term}
          onTermChange={setTerm}
          groups={find(term)}
          searching={false}
          placeholder="Search guides and reports"
          hint="Type to search"
          empty="Nothing matches that"
        />
      </div>
    </Case>
  )
}

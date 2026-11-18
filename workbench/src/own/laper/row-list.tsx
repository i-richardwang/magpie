import { useState } from 'react'

import { Row, RowButton, RowLink, RowList, RowListSkeleton } from '../../../../registry/ui/laper/row-list'
import { Section } from '../../../../registry/ui/laper/section'
import { Select } from '../../../../registry/ui/laper/select'
import { Skeleton } from '../../../../registry/ui/laper/skeleton'
import { Case } from '../../demo'

export const title = 'Row list'

const ENTRIES = [
  { name: 'Weekly numbers', when: '2026-03-02 09:14', change: '+12' },
  { name: 'Monthly review', when: '2026-03-01 18:40', change: '-4' },
  { name: 'Pipeline health', when: '2026-02-27 11:05', change: '+30' },
] as const

/** An entry's two lines and its figure, as a list of what happened lays them out. */
function Entry({ name, when, change }: { name: string; when: string; change: string }) {
  return (
    <>
      <div className="min-w-0 flex-1">
        <p className="truncate">{name}</p>
        <p className="mt-1 text-ink-2">{when}</p>
      </div>
      <p className="font-medium tabular-nums">{change}</p>
    </>
  )
}

export default function RowListDemo() {
  const [opened, setOpened] = useState<string | null>(null)
  const [cadence, setCadence] = useState('weekly')
  return (
    <>
      <Case title="Rows of data" note="Each is lit under the pointer." layout="stack">
        <Section title="History" description="What changed, newest first.">
          <RowList>
            {ENTRIES.map((entry) => (
              <Row key={entry.name} className="flex items-center justify-between gap-6">
                <Entry {...entry} />
              </Row>
            ))}
          </RowList>
        </Section>
      </Case>
      <Case
        title="Rows that open what they stand for"
        note="A button or a link stretched over the row: Tab to one and the row lights."
        layout="stack"
      >
        <Section title="Reports">
          <RowList>
            {ENTRIES.slice(0, 2).map((entry) => (
              <Row key={entry.name} className="flex items-center justify-between gap-6">
                <RowButton onClick={() => setOpened(entry.name)} className="min-w-0 flex-1">
                  <p className="truncate">{entry.name}</p>
                  <p className="mt-1 text-ink-2">{entry.when}</p>
                </RowButton>
                <p className="font-medium tabular-nums">{entry.change}</p>
              </Row>
            ))}
            <Row>
              <RowLink to="/$demo" params={{ demo: 'row-list' }} search={{ row: 'pipeline' }}>
                Pipeline health
              </RowLink>
            </Row>
          </RowList>
        </Section>
        <p className="text-caption text-ink-2">{opened ? `Opened ${opened}` : 'Nothing opened yet'}</p>
      </Case>
      <Case title="A control beside each name" layout="stack">
        <Section title="Schedules">
          <RowList>
            <Row control={<Select value={cadence} onValueChange={setCadence} options={CADENCES} />} width="select">
              Weekly numbers
            </Row>
          </RowList>
        </Section>
      </Case>
      <Case title="Nothing in the list" layout="stack">
        <Section title="History">
          <RowList empty="Nothing has changed yet">{[]}</RowList>
        </Section>
      </Case>
      <Case title="While the rows are read" layout="stack">
        <Section title="History">
          <RowListSkeleton rows={3} rowClassName="flex items-center justify-between gap-6">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Skeleton className="w-2/5" />
              <Skeleton className="w-20" />
            </div>
            <Skeleton className="w-12" />
          </RowListSkeleton>
        </Section>
      </Case>
    </>
  )
}

const CADENCES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

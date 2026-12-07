import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'RowList'
export const group = 'Layout'

const ENTRIES = [
  { name: 'Weekly numbers', when: '2026-03-02 09:14', change: '+12' },
  { name: 'Monthly review', when: '2026-03-01 18:40', change: '-4' },
  { name: 'Pipeline health', when: '2026-02-27 11:05', change: '+30' },
] as const

const LONG_NAME = 'Quarterly revenue by region, plan and sales channel, beside the year before'
const UNBROKEN = 'R-20260302-0042-NORTHLAKE-EASTSHORE-OBSERVATION-SERIES-B'

const CADENCES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

/**
 * An entry's name, whole over as many lines as it takes, over when it happened, as an app lays a
 * row out in the contract's roles.
 */
function Entry({ name, when }: { name: string; when: string }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="font-medium">{name}</span>
      <span className="text-caption text-ink-2">{when}</span>
    </span>
  )
}

/** A change: what was gained in the brand's colour and bolder, what was lost quieter. */
function Change({ figure }: { figure: string }) {
  return (
    <span className={`tabular-nums ${figure.startsWith('+') ? 'font-semibold text-brand' : 'text-ink-2'}`}>
      {figure}
    </span>
  )
}

/**
 * A placeholder bar on the line box of the words it stands for, set in their type (the body's, or
 * the caption's), so a row while it is read is as tall as it will be.
 */
function SkeletonLine({ ui, bar, caption = false }: { ui: Style; bar: string; caption?: boolean }) {
  return (
    <span className={`flex h-lh items-center ${caption ? 'text-caption' : ''}`}>
      <ui.Skeleton className={bar} />
    </span>
  )
}

/** A row's words and its change at its end. */
function Spread({ children, figure }: { children: React.ReactNode; figure: string }) {
  return (
    <span className="flex items-center justify-between gap-6">
      {children}
      <Change figure={figure} />
    </span>
  )
}

export default function RowListDemo({ ui }: { ui: Style }) {
  const [opened, setOpened] = useState<string | null>(null)
  const [cadence, setCadence] = useState('weekly')
  return (
    <>
      <Case title="Rows of data" layout="stack">
        <ui.Section title="History" description="What changed, newest first.">
          <ui.RowList ordered>
            {ENTRIES.map((entry) => (
              <ui.Row key={entry.name}>
                <Spread figure={entry.change}>
                  <Entry {...entry} />
                </Spread>
              </ui.Row>
            ))}
          </ui.RowList>
        </ui.Section>
      </Case>
      <Case
        title="Rows that open what they stand for"
        note="A button or a link stretched over the row: lit under the pointer, and while it has the keyboard."
        layout="stack"
      >
        <ui.Section title="Reports">
          <ui.RowList>
            {ENTRIES.slice(0, 2).map((entry) => (
              <ui.Row key={entry.name}>
                <ui.RowButton onClick={() => setOpened(entry.name)}>
                  <Entry {...entry} />
                </ui.RowButton>
              </ui.Row>
            ))}
            <ui.Row>
              <ui.RowLink href="#/row-list">
                <Entry name="Pipeline health" when="Opens its page" />
              </ui.RowLink>
            </ui.Row>
            <ui.Row
              inline
              control={
                <ui.Button size="sm" variant="secondary" onClick={() => setOpened('the share dialog')}>
                  Share
                </ui.Button>
              }
            >
              <ui.RowButton onClick={() => setOpened(LONG_NAME)}>
                <Entry name={LONG_NAME} when="A control of its own at its end, over the row's way in" />
              </ui.RowButton>
            </ui.Row>
          </ui.RowList>
        </ui.Section>
        <p className="text-caption text-ink-2">{opened ? `Opened ${opened}` : 'Nothing opened yet'}</p>
      </Case>
      <Case
        title="Long words"
        note="A fact's name wraps whole in its column; a value with no spaces breaks where it must; a name beside a control wraps, the control keeping its column."
        layout="stack"
      >
        <ui.Section title="Report">
          <ui.RowList>
            <ui.Row label="Where the numbers for every region were first collected">North lake</ui.Row>
            <ui.Row label="Source">{UNBROKEN}</ui.Row>
            <ui.Row label="Serial" control={<ui.CopyButton label="Serial" value={UNBROKEN} />}>
              {UNBROKEN}
            </ui.Row>
            <ui.Row
              width="select"
              control={<ui.Select aria-label="Cadence" defaultValue="weekly" options={CADENCES} />}
            >
              <Entry name={LONG_NAME} when="Sent to 12 readers" />
            </ui.Row>
          </ui.RowList>
        </ui.Section>
      </Case>
      <Case title="Facts" note="A fact's name leads its row, and what it is ends it." layout="stack">
        <ui.Section title="Report">
          <ui.RowList>
            <ui.Row label="Observer">Lin Wei</ui.Row>
            <ui.Row label="Time">2026-03-02 06:10 to 08:45</ui.Row>
            <ui.Row label="Point">
              <ui.RowLink href="#/row-list">North lake, east shore</ui.RowLink>
            </ui.Row>
            <ui.Row label="Serial" control={<ui.CopyButton label="Serial" value="R-20260302-0042" />}>
              R-20260302-0042
            </ui.Row>
          </ui.RowList>
        </ui.Section>
      </Case>
      <Case title="A control beside each name" layout="stack">
        <ui.Section title="Schedules">
          <ui.RowList>
            <ui.Row
              width="select"
              control={
                <ui.Select
                  aria-label="Weekly numbers cadence"
                  value={cadence}
                  onValueChange={setCadence}
                  options={CADENCES}
                />
              }
            >
              <Entry name="Weekly numbers" when="Sent to 12 readers" />
            </ui.Row>
            <ui.Row
              width="select"
              control={<ui.Select aria-label="Monthly review cadence" defaultValue="monthly" options={CADENCES} />}
            >
              <Entry name="Monthly review" when="Sent to 4 readers" />
            </ui.Row>
          </ui.RowList>
        </ui.Section>
      </Case>
      <Case
        title="A small control at its own size"
        note="A button at the row's end, as wide as its words."
        layout="stack"
      >
        <ui.Section title="Sessions">
          <ui.RowList>
            <ui.Row
              inline
              control={
                <ui.Button size="sm" variant="secondary">
                  Sign out
                </ui.Button>
              }
            >
              <Entry name="Every other device" when="3 signed in this month" />
            </ui.Row>
          </ui.RowList>
        </ui.Section>
      </Case>
      <Case
        title="Rows of a table, each opening its page"
        note="The link's hit area is the whole row, lit under the pointer and ringed inside it with the keyboard; a long name is cut and shown whole on demand; a button in a later cell is its own."
        layout="wide"
      >
        <ui.Section title="Reports" content="table">
          <ui.Table
            aria-label="Reports"
            empty="No reports yet."
            head={
              <>
                <ui.TableHead>Report</ui.TableHead>
                <ui.TableHead numeric width="6rem">
                  Change
                </ui.TableHead>
                <ui.TableHead width="7rem">Action</ui.TableHead>
              </>
            }
          >
            {[...ENTRIES, { name: LONG_NAME, change: '+2' }].map((entry) => (
              <ui.TableRow key={entry.name}>
                <ui.TableCell>
                  <ui.Truncate>
                    <ui.RowLink href="#/row-list">{entry.name}</ui.RowLink>
                  </ui.Truncate>
                </ui.TableCell>
                <ui.TableCell numeric>
                  <Change figure={entry.change} />
                </ui.TableCell>
                <ui.TableCell>
                  <ui.Button size="sm" onClick={() => setOpened(`a copy of ${entry.name}`)}>
                    Copy
                  </ui.Button>
                </ui.TableCell>
              </ui.TableRow>
            ))}
          </ui.Table>
        </ui.Section>
        <p className="text-caption text-ink-2">{opened ? `Opened ${opened}` : 'Nothing opened yet'}</p>
      </Case>
      <Case title="Nothing in the list" layout="stack">
        <ui.Section title="History">
          <ui.RowList empty="Nothing has changed yet.">{[]}</ui.RowList>
        </ui.Section>
      </Case>
      <Case title="While the rows are read" layout="stack">
        <ui.Section title="History">
          <ui.RowListSkeleton rows={3}>
            <Spread figure="">
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <SkeletonLine ui={ui} bar="h-4 w-2/5" />
                <SkeletonLine ui={ui} bar="h-3 w-24" caption />
              </span>
            </Spread>
          </ui.RowListSkeleton>
        </ui.Section>
      </Case>
      <Case title="Facts while they are read" layout="stack">
        <ui.Section title={<SkeletonLine ui={ui} bar="h-4 w-16" />}>
          <ui.RowListSkeleton rows={3} label={<SkeletonLine ui={ui} bar="h-4 w-14" />}>
            <SkeletonLine ui={ui} bar="h-4 w-40" />
          </ui.RowListSkeleton>
        </ui.Section>
      </Case>
    </>
  )
}

import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { TableSort } from '../../../registry/ui/contract/table'
import { Case, wait } from '../demo'

export const title = 'Section'
export const group = 'Layout'

/** Rows of a section's card, as the contract lays them: edge to edge, each keeping the section's inset. */
function Rows({ ui, names }: { ui: Style; names: readonly string[] }) {
  return (
    <ui.RowList>
      {names.map((name) => (
        <ui.Row key={name}>{name}</ui.Row>
      ))}
    </ui.RowList>
  )
}

function ReportsHead({ ui }: { ui: Style }) {
  return (
    <>
      <ui.TableHead>Report</ui.TableHead>
      <ui.TableHead numeric>Readers</ui.TableHead>
    </>
  )
}

/** A section whose read failed, read again in a second. */
function Failing({ ui }: { ui: Style }) {
  const [retrying, setRetrying] = useState(false)
  return (
    <ui.Section
      title="Members"
      failure={{
        retrying,
        onRetry: () => {
          setRetrying(true)
          void wait(1500).then(() => setRetrying(false))
        },
      }}
    />
  )
}

/** How the readers are counted, and what each count lists: every report, or the few teams they are of. */
const COUNTS = {
  report: [
    ['Weekly numbers', 412],
    ['Monthly review', 97],
    ['Pipeline health', 1180],
    ['Churn by plan', 268],
    ['Support load', 53],
  ],
  team: [
    ['Growth', 777],
    ['Platform', 1233],
  ],
} as const

type By = keyof typeof COUNTS

/** A column of what a count lists: the name, or its readers. */
type Column = 0 | 1

/**
 * A section whose switch changes what its table lists, read again in a second. Every column
 * sorts and every row opens what it names, so the keyboard comes to rest in each of its corners.
 */
function Readers({ ui }: { ui: Style }) {
  const [by, setBy] = useState<By>('report')
  const [order, setOrder] = useState<{ column: Column; sort: TableSort }>({ column: 1, sort: 'descending' })
  const [refreshing, setRefreshing] = useState(false)
  const refresh = () => {
    setRefreshing(true)
    void wait(1500).then(() => setRefreshing(false))
  }
  const sorts = (column: Column) => {
    const sort = order.column === column ? order.sort : 'none'
    return { sort, onSort: () => setOrder({ column, sort: sort === 'ascending' ? 'descending' : 'ascending' }) }
  }
  const compared = (a: string | number, b: string | number) =>
    String(a).localeCompare(String(b), undefined, { numeric: true }) * (order.sort === 'ascending' ? 1 : -1)
  const listed = COUNTS[by].toSorted((a, b) => compared(a[order.column], b[order.column]))
  return (
    <ui.Section
      title="Readers"
      content="table"
      view={by}
      refreshing={refreshing}
      actions={
        <>
          <ui.Segmented
            aria-label="Counted by"
            value={by}
            onValueChange={setBy}
            options={[
              { value: 'report', label: 'Report' },
              { value: 'team', label: 'Team' },
            ]}
          />
          <ui.Button size="sm" onClick={refresh}>
            Refresh
          </ui.Button>
        </>
      }
    >
      <ui.Table
        aria-label="Readers"
        head={
          <>
            <ui.TableHead {...sorts(0)}>{by === 'report' ? 'Report' : 'Team'}</ui.TableHead>
            <ui.TableHead numeric {...sorts(1)}>
              Readers
            </ui.TableHead>
          </>
        }
        empty="No readers yet."
      >
        {listed.map(([name, readers]) => (
          <ui.TableRow key={name}>
            <ui.TableCell>
              <ui.RowButton onClick={() => {}}>{name}</ui.RowButton>
            </ui.TableCell>
            <ui.TableCell numeric>{readers}</ui.TableCell>
          </ui.TableRow>
        ))}
      </ui.Table>
    </ui.Section>
  )
}

export default function SectionDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Rows" layout="stack">
        <ui.Section title="Members">
          <Rows ui={ui} names={['Owner', 'Editors', 'Viewers']} />
        </ui.Section>
      </Case>
      <Case title="With a line and controls acting on all of it" layout="stack">
        <ui.Section
          title="Members"
          description="Who can open the project"
          actions={
            <ui.Button size="sm" variant="primary">
              Invite
            </ui.Button>
          }
        >
          <Rows ui={ui} names={['Owner', 'Editors']} />
        </ui.Section>
      </Case>
      <Case title="A figure, inset" layout="stack">
        <ui.Section
          title="Requests"
          content="figure"
          actions={
            <ui.Segmented
              aria-label="Range"
              value="7d"
              onValueChange={() => {}}
              options={[
                { value: '24h', label: '24h' },
                { value: '7d', label: '7 days' },
              ]}
            />
          }
        >
          <ui.Meter aria-label="Requests used" value={62} />
        </ui.Section>
      </Case>
      <Case title="A table" layout="wide">
        <ui.Section title="Reports" content="table">
          <ui.Table aria-label="Reports" head={<ReportsHead ui={ui} />} empty="No reports yet.">
            {[
              ['Weekly numbers', 412],
              ['Monthly review', 97],
              ['Pipeline health', 1180],
            ].map(([name, readers]) => (
              <ui.TableRow key={name}>
                <ui.TableCell>{name}</ui.TableCell>
                <ui.TableCell numeric>{readers}</ui.TableCell>
              </ui.TableRow>
            ))}
          </ui.Table>
        </ui.Section>
      </Case>
      <Case
        title="A switch of what it lists, read again"
        note="The card keeps its height from the longer list to the shorter, until the room that leaves is out of view. Read again, what it lists stays, faded, until the answer comes; an answer that comes at once fades nothing."
        layout="wide"
      >
        <Readers ui={ui} />
      </Case>
      <Case title="Nothing in it" layout="stack">
        <ui.Section title="Invoices">
          <ui.SectionEmpty>No invoices yet.</ui.SectionEmpty>
        </ui.Section>
      </Case>
      <Case title="Could not be read" note="Try again reads it again; the read takes a second." layout="stack">
        <Failing ui={ui} />
      </Case>
      <Case title="Loading" layout="stack">
        <ui.Section
          title={<ui.Skeleton className="h-4 w-24" />}
          content="table"
          actions={<ui.Skeleton className="h-7 w-16" />}
        >
          <ui.TableSkeleton head={<ReportsHead ui={ui} />} rows={3}>
            <ui.TableCell>
              <ui.Skeleton className="h-4 w-32" />
            </ui.TableCell>
            <ui.TableCell numeric>
              <ui.Skeleton className="ml-auto h-4 w-10" />
            </ui.TableCell>
          </ui.TableSkeleton>
        </ui.Section>
      </Case>
      <Case title="What cannot be undone" layout="stack">
        <ui.Section title="Danger zone" variant="danger">
          <ui.RowList>
            <ui.Row
              inline
              control={
                <ui.Button size="sm" variant="danger">
                  Delete
                </ui.Button>
              }
            >
              <span className="flex flex-col gap-1">
                <span className="font-medium">Delete the project</span>
                <span className="text-ink-2">Everything in it goes too, for good.</span>
              </span>
            </ui.Row>
          </ui.RowList>
        </ui.Section>
      </Case>
    </>
  )
}

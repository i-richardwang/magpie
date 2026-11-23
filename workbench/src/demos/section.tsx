import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, wait } from '../demo'

export const title = 'Section'
export const group = 'Layout'

/** Rows an app lays in a section of its own, edge to edge, each keeping the section's inset. */
function Rows({ names }: { names: readonly string[] }) {
  return (
    <div className="divide-y divide-line-soft">
      {names.map((name) => (
        <p key={name} className="px-6 py-4">
          {name}
        </p>
      ))}
    </div>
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

export default function SectionDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Rows" layout="stack">
        <ui.Section title="Members">
          <Rows names={['Owner', 'Editors', 'Viewers']} />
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
          <Rows names={['Owner', 'Editors']} />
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

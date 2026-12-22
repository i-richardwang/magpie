import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { PageSize } from '../../../registry/ui/contract/pagination'
import { PAGE_SIZES, usePagedRows } from '../../../registry/ui/contract/pagination'
import type { TableSort } from '../../../registry/ui/contract/table'
import type { Tone } from '../../../registry/ui/contract/tone'
import { Case, cycled } from '../demo'

export const title = 'Table'
export const group = 'Data'

interface Report {
  id: number
  name: string
  owner: string
  state: { tone: Tone; words: string }
  readers: number
  sizeMb: number
  beta: boolean
}

const NAMES = [
  'Weekly numbers',
  'Monthly review',
  'Pipeline health',
  'Churn by plan',
  'Hiring funnel',
  'Ad spend',
] as const
const TEAMS = ['Design', 'Sales', 'Finance', 'Support', 'People']
const OWNERS = ['Ada Lin', 'Sam Reyes', 'Kim Osei', 'Noor Haddad'] as const
const STATES = [
  { tone: 'success', words: 'Sent' },
  { tone: 'info', words: 'Scheduled' },
  { tone: 'neutral', words: 'Draft' },
  { tone: 'warning', words: 'Late' },
  { tone: 'danger', words: 'Failed' },
] as const satisfies ReadonlyArray<Report['state']>

const REPORTS: Report[] = Array.from({ length: 87 }, (_, index) => ({
  id: index + 1,
  name: `${cycled(NAMES, index)} ${Math.floor(index / NAMES.length) + 1}`,
  owner: cycled(OWNERS, index),
  state: cycled(STATES, index * 3),
  readers: (index * 37) % 1200,
  sizeMb: ((index * 7.3) % 90) + 0.4,
  beta: index % 9 === 0,
}))

const sizeOf = (megabytes: number) => `${megabytes.toFixed(1)} MB`

/** The other columns' widths: the report's name fills the rest, so no page or order moves a column. */
const WIDTHS = { owner: '11rem', state: '8rem', readers: '7rem', size: '7rem' } as const

function ReportsHead({ ui }: { ui: Style }) {
  return (
    <>
      <ui.TableHead>Report</ui.TableHead>
      <ui.TableHead width={WIDTHS.owner}>Owner</ui.TableHead>
      <ui.TableHead width={WIDTHS.state}>State</ui.TableHead>
      <ui.TableHead numeric width={WIDTHS.readers}>
        Readers
      </ui.TableHead>
      <ui.TableHead numeric width={WIDTHS.size}>
        Size
      </ui.TableHead>
    </>
  )
}

function ReportRow({ ui, report }: { ui: Style; report: Report }) {
  return (
    <ui.TableRow>
      <ui.TableCell>
        {/* The tag stands beside the name, whole; where the column is narrow, the name gives way and is cut. */}
        <span className="flex min-w-0 items-center gap-2">
          <ui.Truncate>{report.name}</ui.Truncate>
          {report.beta && <ui.Tag tone="info">Beta</ui.Tag>}
        </span>
      </ui.TableCell>
      <ui.TableCell>
        <span className="flex min-w-0 items-center gap-2">
          <ui.Avatar name={report.owner} />
          <ui.Truncate>{report.owner}</ui.Truncate>
        </span>
      </ui.TableCell>
      <ui.TableCell>
        <ui.Status tone={report.state.tone}>{report.state.words}</ui.Status>
      </ui.TableCell>
      <ui.TableCell numeric>{report.readers.toLocaleString('en')}</ui.TableCell>
      <ui.TableCell numeric>{sizeOf(report.sizeMb)}</ui.TableCell>
    </ui.TableRow>
  )
}

function SkeletonRow({ ui }: { ui: Style }) {
  return (
    <>
      <ui.TableCell>
        {/* The name's column is what is left, at least eight characters: a name's bar is never longer than it. */}
        <ui.Skeleton className="h-4 w-36 max-w-full" />
      </ui.TableCell>
      <ui.TableCell>
        <ui.Skeleton className="h-4 w-28" />
      </ui.TableCell>
      <ui.TableCell>
        <ui.Skeleton className="h-4 w-16" />
      </ui.TableCell>
      <ui.TableCell numeric>
        <ui.Skeleton className="ml-auto h-4 w-10" />
      </ui.TableCell>
      <ui.TableCell numeric>
        <ui.Skeleton className="ml-auto h-4 w-14" />
      </ui.TableCell>
    </>
  )
}

const NoReports = ({ ui }: { ui: Style }) => (
  <ui.Empty title="No reports yet" description="A report shows here once someone on the team sends one.">
    <ui.Button variant="primary">New report</ui.Button>
  </ui.Empty>
)

const ROLES = [
  { value: 'owner', label: 'Owner' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
]

/** A row of words, a row of small controls, and a row being edited, its fields open. */
function Members({ ui }: { ui: Style }) {
  return (
    <ui.Table
      aria-label="Members"
      head={
        <>
          <ui.TableHead>Name</ui.TableHead>
          <ui.TableHead>Role</ui.TableHead>
          <ui.TableHead>Weekly digest</ui.TableHead>
          <ui.TableHead>Action</ui.TableHead>
        </>
      }
      empty="No members"
    >
      <ui.TableRow>
        <ui.TableCell>Ada Lin</ui.TableCell>
        <ui.TableCell>Owner</ui.TableCell>
        <ui.TableCell>Sent</ui.TableCell>
        <ui.TableCell>None</ui.TableCell>
      </ui.TableRow>
      <ui.TableRow>
        <ui.TableCell>Sam Reyes</ui.TableCell>
        <ui.TableCell>
          <ui.Tag>Editor</ui.Tag>
        </ui.TableCell>
        <ui.TableCell>
          <ui.Switch aria-label="Send Sam Reyes the weekly digest" defaultChecked />
        </ui.TableCell>
        <ui.TableCell>
          <ui.Button size="sm">Remove</ui.Button>
        </ui.TableCell>
      </ui.TableRow>
      <ui.TableRow>
        <ui.TableCell>
          <ui.Input aria-label="Name" defaultValue="Kim Osei" />
        </ui.TableCell>
        <ui.TableCell>
          <ui.Select aria-label="Role" defaultValue="viewer" options={ROLES} />
        </ui.TableCell>
        <ui.TableCell>
          <ui.Checkbox aria-label="Send Kim Osei the weekly digest" defaultChecked />
        </ui.TableCell>
        <ui.TableCell>
          <ui.Button variant="primary">Save</ui.Button>
        </ui.TableCell>
      </ui.TableRow>
    </ui.Table>
  )
}

function Paged({ ui }: { ui: Style }) {
  const [pageSize, setPageSize] = useState<PageSize>(PAGE_SIZES[0])
  const paged = usePagedRows(REPORTS, pageSize)
  return (
    <>
      <ui.Table
        aria-label="Reports"
        head={<ReportsHead ui={ui} />}
        empty={<NoReports ui={ui} />}
        foot={<ui.Pagination {...paged.pagination} onPageSizeChange={setPageSize} />}
      >
        {paged.rows.map((report) => (
          <ReportRow key={report.id} ui={ui} report={report} />
        ))}
      </ui.Table>
      <p className="text-caption text-ink-2">
        Page {paged.pagination.page}, {pageSize} a page, rows {paged.rows[0]?.id}–{paged.rows.at(-1)?.id} of{' '}
        {REPORTS.length}
      </p>
    </>
  )
}

/** A column the reports can be sorted by, and how each compares two. */
const SORTS = {
  name: (a: Report, b: Report) => a.name.localeCompare(b.name),
  readers: (a: Report, b: Report) => a.readers - b.readers,
  size: (a: Report, b: Report) => a.sizeMb - b.sizeMb,
}

/** The next order a column asks for, as an app might keep it: rising, falling, then none. */
const NEXT: Record<TableSort, TableSort> = { none: 'ascending', ascending: 'descending', descending: 'none' }

function Sorted({ ui }: { ui: Style }) {
  const [by, setBy] = useState<{ column: keyof typeof SORTS; sort: TableSort }>({
    column: 'readers',
    sort: 'descending',
  })
  const sortOf = (column: keyof typeof SORTS) => (by.column === column ? by.sort : 'none')
  const ask = (column: keyof typeof SORTS) => () => setBy({ column, sort: NEXT[sortOf(column)] })
  const rows = REPORTS.slice(0, 6)
  if (by.sort !== 'none') {
    rows.sort(SORTS[by.column])
    if (by.sort === 'descending') rows.reverse()
  }
  return (
    <ui.Table
      aria-label="Reports"
      head={
        <>
          <ui.TableHead sort={sortOf('name')} onSort={ask('name')}>
            Report
          </ui.TableHead>
          <ui.TableHead width={WIDTHS.owner}>Owner</ui.TableHead>
          <ui.TableHead width={WIDTHS.state}>State</ui.TableHead>
          <ui.TableHead numeric width={WIDTHS.readers} sort={sortOf('readers')} onSort={ask('readers')}>
            Readers
          </ui.TableHead>
          <ui.TableHead numeric width={WIDTHS.size} sort={sortOf('size')} onSort={ask('size')}>
            Size
          </ui.TableHead>
        </>
      }
      empty={<NoReports ui={ui} />}
    >
      {rows.map((report) => (
        <ReportRow key={report.id} ui={ui} report={report} />
      ))}
    </ui.Table>
  )
}

type Load = 'loading' | 'empty' | 'rows'

function Loads({ ui }: { ui: Style }) {
  const [load, setLoad] = useState<Load>('loading')
  const rows = load === 'rows' ? REPORTS.slice(0, 4) : []
  return (
    <>
      <ui.Segmented
        aria-label="What the table has"
        value={load}
        onValueChange={setLoad}
        options={[
          { value: 'loading', label: 'Loading' },
          { value: 'empty', label: 'No rows' },
          { value: 'rows', label: 'Four rows' },
        ]}
      />
      <div aria-busy={load === 'loading'}>
        {load === 'loading' ? (
          <ui.TableSkeleton head={<ReportsHead ui={ui} />} rows={4}>
            <SkeletonRow ui={ui} />
          </ui.TableSkeleton>
        ) : (
          <ui.Table aria-label="Reports" head={<ReportsHead ui={ui} />} empty={<NoReports ui={ui} />}>
            {rows.map((report) => (
              <ReportRow key={report.id} ui={ui} report={report} />
            ))}
          </ui.Table>
        )}
      </div>
    </>
  )
}

/** The reports in a card, a few to a page, which can be read without their owner and size. */
function Pared({ ui }: { ui: Style }) {
  const paged = usePagedRows(REPORTS, 5)
  return (
    <ui.Section title="Reports" content="table" actions={<ui.Button size="sm">New report</ui.Button>}>
      <ui.Table
        aria-label="Reports"
        head={
          <>
            <ui.TableHead>Report</ui.TableHead>
            <ui.TableHead secondary width="7.5rem">
              Owner
            </ui.TableHead>
            <ui.TableHead numeric width="6rem">
              Readers
            </ui.TableHead>
            <ui.TableHead numeric secondary width="6.5rem">
              Size
            </ui.TableHead>
          </>
        }
        empty="No reports"
        foot={<ui.Pagination {...paged.pagination} />}
      >
        {paged.rows.map((report) => (
          <ui.TableRow key={report.id}>
            <ui.TableCell>{report.name}</ui.TableCell>
            <ui.TableCell secondary>{report.owner}</ui.TableCell>
            <ui.TableCell numeric>{report.readers.toLocaleString('en')}</ui.TableCell>
            <ui.TableCell numeric secondary>
              {sizeOf(report.sizeMb)}
            </ui.TableCell>
          </ui.TableRow>
        ))}
      </ui.Table>
    </ui.Section>
  )
}

/** The reports by their readers, each one's place before its name: the name's column says the least it keeps. */
function Ranked({ ui }: { ui: Style }) {
  const ranked = REPORTS.toSorted((one, other) => other.readers - one.readers).slice(0, 4)
  return (
    <ui.Section title="Most read" content="table">
      <ui.Table
        aria-label="Reports by their readers"
        head={
          <>
            <ui.TableHead least="14rem">Report</ui.TableHead>
            <ui.TableHead secondary width="7.5rem">
              Owner
            </ui.TableHead>
            <ui.TableHead numeric width="6rem">
              Readers
            </ui.TableHead>
          </>
        }
        empty="No reports"
      >
        {ranked.map((report, index) => (
          <ui.TableRow key={report.id}>
            <ui.TableCell>
              <span className="flex min-w-0 items-center gap-3">
                <span className="w-8 shrink-0">
                  <ui.Tag>{index + 1}</ui.Tag>
                </span>
                <ui.Truncate>{report.name}</ui.Truncate>
              </span>
            </ui.TableCell>
            <ui.TableCell secondary>{report.owner}</ui.TableCell>
            <ui.TableCell numeric>{report.readers.toLocaleString('en')}</ui.TableCell>
          </ui.TableRow>
        ))}
      </ui.Table>
    </ui.Section>
  )
}

const LONG = [
  {
    id: 1,
    name: 'Quarterly revenue by region, plan and sales channel, with the year before beside it for comparison',
    team: 'Sales',
    owner: 'Sam Reyes',
    note: 'Numbers for the Asia Pacific region arrive a day after the others, so the first send of each quarter leaves them out and a second send follows.',
    readers: 1_204_311,
  },
  {
    id: 2,
    name: 'Design review',
    team: 'Design',
    owner: 'Ada Lin',
    note: 'Short.',
    readers: 12,
  },
  {
    id: 3,
    name: 'Supercalifragilisticexpialidocious-onboarding-funnel-breakdown-by-week',
    team: 'People',
    owner: 'Kim Osei',
    note: 'A name with no spaces in it, which can only be cut or broken, not wrapped at a word.',
    readers: 98_765,
  },
]

export default function TableDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        layout="wide"
        title="Paged at the foot"
        note="A long list paged by its owner (usePagedRows): the rows of the page in view, and a Pagination with the choice of page size as the foot. A larger page keeps the row that led it in view. Numeric columns sit at their far end in digits of one width. The columns after the name are given their widths, so no page moves them; the name fills the rest."
      >
        <Paged ui={ui} />
      </Case>
      <Case
        layout="wide"
        title="Sorted by a column"
        note="A press on a sortable column’s name asks for its next order, rising, falling, then none; its owner sorts the rows. No order moves a column."
      >
        <Sorted ui={ui} />
      </Case>
      <Case
        layout="wide"
        title="Loading, then empty or filled"
        note="The skeleton keeps the frame and the column names, so nothing should move when the rows arrive. With no rows the table says its empty in their place."
      >
        <Loads ui={ui} />
      </Case>
      <Case layout="wide" title="With no rows">
        <ui.Table aria-label="Reports" head={<ReportsHead ui={ui} />} empty={<NoReports ui={ui} />}>
          {[]}
        </ui.Table>
      </Case>
      <Case layout="wide" title="With no rows, said in a line">
        <ui.Table aria-label="Reports" head={<ReportsHead ui={ui} />} empty="No reports">
          {[]}
        </ui.Table>
      </Case>
      <Case
        layout="wide"
        title="Skeleton"
        note="Five rows coming, and then forty: a skeleton holds no more than fill a screen."
      >
        <ui.TableSkeleton head={<ReportsHead ui={ui} />} rows={5}>
          <SkeletonRow ui={ui} />
        </ui.TableSkeleton>
        <ui.TableSkeleton head={<ReportsHead ui={ui} />} rows={40}>
          <SkeletonRow ui={ui} />
        </ui.TableSkeleton>
      </Case>
      <Case
        layout="wide"
        title="Many rows and no foot"
        note="Twenty-three rows given at once and no foot: a table shows every row it is given."
      >
        <ui.Table aria-label="Reports" head={<ReportsHead ui={ui} />} empty={<NoReports ui={ui} />}>
          {REPORTS.slice(0, 23).map((report) => (
            <ReportRow key={report.id} ui={ui} report={report} />
          ))}
        </ui.Table>
      </Case>
      <Case
        layout="wide"
        title="Figures with a total"
        note="The total row's label spans the columns before the figures. A short table that neither pages nor sorts is given no widths, and is laid out from what it holds."
      >
        <ui.Table
          aria-label="Readers by team"
          head={
            <>
              <ui.TableHead>Team</ui.TableHead>
              <ui.TableHead>Lead</ui.TableHead>
              <ui.TableHead numeric>Reports</ui.TableHead>
              <ui.TableHead numeric>Readers</ui.TableHead>
            </>
          }
          empty={<NoReports ui={ui} />}
        >
          {TEAMS.map((team, index) => (
            <ui.TableRow key={team}>
              <ui.TableCell>{team}</ui.TableCell>
              <ui.TableCell>{cycled(OWNERS, index)}</ui.TableCell>
              <ui.TableCell numeric>{(index + 2) * 3}</ui.TableCell>
              <ui.TableCell numeric>{((index + 1) * 1111).toLocaleString('en')}</ui.TableCell>
            </ui.TableRow>
          ))}
          <ui.TableRow>
            <ui.TableCell colSpan={2}>Total</ui.TableCell>
            <ui.TableCell numeric>60</ui.TableCell>
            <ui.TableCell numeric>16,665</ui.TableCell>
          </ui.TableRow>
        </ui.Table>
      </Case>
      <Case
        layout="wide"
        title="Wider than its frame, with long text"
        note="Its columns given 46rem between them, and the name at least eight characters (twelve where nothing can hover, as it wraps whole there), the table scrolls sideways inside a narrower frame rather than squeeze them. A cell's text stays on one line, cut where it runs past its column and shown whole on demand: under the pointer, or as a control in it takes the keyboard's focus; where nothing can hover, it wraps whole."
      >
        <ui.Table
          aria-label="Reports with notes"
          head={
            <>
              <ui.TableHead>Report</ui.TableHead>
              <ui.TableHead width="8rem">Team</ui.TableHead>
              <ui.TableHead width="10rem">Owner</ui.TableHead>
              <ui.TableHead width="20rem">Note</ui.TableHead>
              <ui.TableHead numeric width="8rem">
                Readers
              </ui.TableHead>
            </>
          }
          empty={<NoReports ui={ui} />}
        >
          {LONG.map((report) => (
            <ui.TableRow key={report.id}>
              <ui.TableCell>{report.name}</ui.TableCell>
              <ui.TableCell>
                <ui.Tag>{report.team}</ui.Tag>
              </ui.TableCell>
              <ui.TableCell>{report.owner}</ui.TableCell>
              <ui.TableCell>{report.note}</ui.TableCell>
              <ui.TableCell numeric>{report.readers.toLocaleString('en')}</ui.TableCell>
            </ui.TableRow>
          ))}
        </ui.Table>
      </Case>
      <Case
        layout="wide"
        title="Words, small controls, and a row being edited"
        note="Each row is as tall as the others, whether its cells hold words, a tag, a switch and a small button, or the fields and the button of a row being edited."
      >
        <Members ui={ui} />
      </Case>
      <Case
        layout="wide"
        title="Secondary columns"
        note="The owner and the size are secondary: a table with no room for every column leaves them out, so the name keeps its room, and the readers, then the last column, end where the size did, and where the foot does. So a table that shows every column never scrolls, whatever widths it is given: the second card is a little narrower than the four columns need, the third a phone wide."
      >
        <Pared ui={ui} />
        <div className="max-w-md">
          <Pared ui={ui} />
        </div>
        <div className="max-w-sm">
          <Pared ui={ui} />
        </div>
      </Case>
      <Case
        layout="wide"
        title="A column that says its least"
        note="The name stands after its place, so its column says the least it keeps: fourteen rem, where a column keeps eight characters unasked. The second card has no room for that beside the owner, so the owner is left out; the third has none for it beside the readers either, so it scrolls, the name kept whole."
      >
        <Ranked ui={ui} />
        <div className="max-w-md">
          <Ranked ui={ui} />
        </div>
        <div className="max-w-72">
          <Ranked ui={ui} />
        </div>
      </Case>
      <Case
        layout="wide"
        title="Many columns in a narrow frame"
        note="Seven columns in a card a phone wide: the other columns keep their widths, the name keeps eight characters at least (twelve where nothing can hover), and the table scrolls inside the card. Each row opens its report, the whole row the link."
      >
        <div className="max-w-sm">
          <ui.Section title="Reports" content="table">
            <ui.Table
              aria-label="Reports in a narrow frame"
              head={
                <>
                  <ui.TableHead>Report</ui.TableHead>
                  <ui.TableHead width="9rem">Owner</ui.TableHead>
                  <ui.TableHead width="8rem">State</ui.TableHead>
                  <ui.TableHead width="7rem">Team</ui.TableHead>
                  <ui.TableHead numeric width="7rem">
                    Readers
                  </ui.TableHead>
                  <ui.TableHead numeric width="7rem">
                    Size
                  </ui.TableHead>
                  <ui.TableHead numeric width="8rem">
                    Sent
                  </ui.TableHead>
                </>
              }
              empty={<NoReports ui={ui} />}
            >
              {[...LONG, ...LONG.map((report) => ({ ...report, id: report.id + LONG.length }))].map((report, index) => (
                <ui.TableRow key={report.id}>
                  <ui.TableCell>
                    <ui.Truncate>
                      <ui.RowLink href="#/table">{report.name}</ui.RowLink>
                    </ui.Truncate>
                  </ui.TableCell>
                  <ui.TableCell>{report.owner}</ui.TableCell>
                  <ui.TableCell>
                    <ui.Status tone={cycled(STATES, index).tone}>{cycled(STATES, index).words}</ui.Status>
                  </ui.TableCell>
                  <ui.TableCell>
                    <ui.Tag>{report.team}</ui.Tag>
                  </ui.TableCell>
                  <ui.TableCell numeric>{report.readers.toLocaleString('en')}</ui.TableCell>
                  <ui.TableCell numeric>{sizeOf(report.readers / 9000)}</ui.TableCell>
                  <ui.TableCell numeric>2026-03-0{index + 1}</ui.TableCell>
                </ui.TableRow>
              ))}
            </ui.Table>
          </ui.Section>
        </div>
      </Case>
      <Case title="A mark alone in a dense row" layout="stack">
        <ui.Table
          aria-label="Sends"
          head={
            <>
              <ui.TableHead>Send</ui.TableHead>
              <ui.TableHead numeric>Minutes</ui.TableHead>
            </>
          }
          empty={<NoReports ui={ui} />}
        >
          {STATES.map((state, index) => (
            <ui.TableRow key={state.words}>
              <ui.TableCell>
                <span className="inline-flex items-center gap-2">
                  Weekly numbers, run {index + 1}
                  <ui.Status tone={state.tone} aria-label={state.words} />
                </span>
              </ui.TableCell>
              <ui.TableCell numeric>{(index + 1) * 4}</ui.TableCell>
            </ui.TableRow>
          ))}
        </ui.Table>
      </Case>
    </>
  )
}

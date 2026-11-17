import { useState } from 'react'

import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Empty'
export const group = 'Status'

const Document = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
)

const Search = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
)

const DRAFTS = ['Weekly numbers', 'Churn by plan', 'Hiring funnel']

/** A list whose last item can be removed, and the empty that stands in its place. */
function Emptying({ ui }: { ui: Style }) {
  const [drafts, setDrafts] = useState(DRAFTS)
  return (
    <>
      {drafts.length === 0 ? (
        <ui.Empty icon={<Document />} title="No drafts" description="A report you start and do not send is kept here.">
          <ui.Button onClick={() => setDrafts(DRAFTS)}>Restore the drafts</ui.Button>
        </ui.Empty>
      ) : (
        <ul className="grid gap-2">
          {drafts.map((draft) => (
            <li key={draft} className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
              <span className="text-ink">{draft}</span>
              <ui.Button size="sm" variant="ghost" onClick={() => setDrafts(drafts.filter((each) => each !== draft))}>
                Discard
              </ui.Button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="text-caption text-ink-2">
        {drafts.length === 0 ? 'No drafts left' : `${drafts.length} drafts`}
      </p>
    </>
  )
}

export default function EmptyDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Everything it holds" layout="stack">
        <ui.Empty
          icon={<Document />}
          title="No reports yet"
          description="A report shows here once someone on the team sends one."
        >
          <ui.Button variant="primary">New report</ui.Button>
        </ui.Empty>
      </Case>
      <Case title="A title alone" layout="stack">
        <ui.Empty title="No readers" />
      </Case>
      <Case title="A title and a description, no icon" layout="stack">
        <ui.Empty title="Nothing scheduled" description="Schedule a report to send it on a day of the week." />
      </Case>
      <Case title="A search that finds nothing, with two ways forward" layout="stack">
        <ui.Empty
          icon={<Search />}
          title="No reports match “quarterly”"
          description="Try another word, or look in every team."
        >
          <ui.Button variant="ghost">Clear the search</ui.Button>
          <ui.Button>Search every team</ui.Button>
        </ui.Empty>
      </Case>
      <Case title="Taking a height" note="Given h-64 by its caller, as where it fills a panel." layout="stack">
        <ui.Empty className="h-64" icon={<Document />} title="No reports yet" />
      </Case>
      <Case
        title="Where the last item goes away"
        note="The empty is not a live region; the line under it, a status, says the change."
        layout="stack"
      >
        <Emptying ui={ui} />
      </Case>
      <Case title="Long words" layout="stack">
        <ui.Empty
          icon={<Document />}
          title="No reports have been shared with the Asia Pacific finance team in the last ninety days"
          description="Reports shared with a team show here, newest first, with the person who shared them and the date. Ask someone on another team to share one, or start a report of your own and share it from its page."
        />
      </Case>
    </>
  )
}

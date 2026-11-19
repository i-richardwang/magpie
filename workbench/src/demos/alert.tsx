import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { Tone } from '../../../registry/ui/contract/tone'
import { Case } from '../demo'

export const title = 'Alert'
export const group = 'Status'

const NOTICES: { tone: Tone; title: string; description: string }[] = [
  { tone: 'neutral', title: 'Sending is off', description: 'Reports are kept as drafts until it is turned on.' },
  { tone: 'info', title: 'A new export format', description: 'Reports can now be sent as spreadsheets.' },
  { tone: 'success', title: 'All reports sent', description: '128 readers received this week’s numbers.' },
  { tone: 'warning', title: 'Sending is paused', description: 'Reports are kept until it is turned on again.' },
  { tone: 'danger', title: 'Monthly review failed', description: 'The finance export could not be read.' },
]

/** A notice that appears in answer to something, so it is announced: as an alert, or as a status. */
function Answering({ ui }: { ui: Style }) {
  const [shown, setShown] = useState<'none' | 'alert' | 'status'>('none')
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <ui.Button onClick={() => setShown('alert')}>Send Monthly review</ui.Button>
        <ui.Button onClick={() => setShown('status')}>Schedule Weekly numbers</ui.Button>
        <ui.Button variant="ghost" onClick={() => setShown('none')} disabled={shown === 'none'}>
          Clear
        </ui.Button>
      </div>
      {shown === 'alert' && (
        <ui.Alert
          role="alert"
          tone="danger"
          title="Monthly review was not sent"
          description="The finance export could not be read."
        >
          <ui.Button size="sm" onClick={() => setShown('none')}>
            Try again
          </ui.Button>
        </ui.Alert>
      )}
      {shown === 'status' && (
        <ui.Alert
          role="status"
          tone="success"
          title="Weekly numbers is scheduled"
          description="It goes out on Monday at 09:00."
        />
      )}
      <p className="text-caption text-ink-2">Shown: {shown === 'none' ? 'nothing' : `role="${shown}"`}</p>
    </>
  )
}

export default function AlertDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Every tone, with a description" layout="stack">
        {NOTICES.map((notice) => (
          <ui.Alert key={notice.tone} tone={notice.tone} title={notice.title} description={notice.description} />
        ))}
      </Case>
      <Case title="A title alone" note="info unless a tone is given." layout="stack">
        <ui.Alert title="Reports are sent from reports@example.com" />
        <ui.Alert tone="warning" title="Two readers have bounced" />
      </Case>
      <Case title="With the way forward" layout="stack">
        <ui.Alert tone="warning" title="Sending is paused" description="Reports are kept until it is turned on again.">
          <ui.Button size="sm">Turn on</ui.Button>
        </ui.Alert>
        <ui.Alert tone="danger" title="Monthly review failed" description="The finance export could not be read.">
          <ui.Button size="sm" variant="ghost">
            See the log
          </ui.Button>
          <ui.Button size="sm" variant="primary">
            Try again
          </ui.Button>
        </ui.Alert>
        <ui.Alert tone="info" title="A new export format">
          <ui.Button size="sm" variant="ghost">
            Read more
          </ui.Button>
        </ui.Alert>
      </Case>
      <Case
        title="Appearing in answer to something"
        note="A failure is said at once (role alert); news that can wait after what is being heard (role status)."
        layout="stack"
      >
        <Answering ui={ui} />
      </Case>
      <Case title="Long words" layout="stack">
        <ui.Alert
          tone="warning"
          title="Reports for the Asia Pacific region arrive a day after the others, so the first send of each quarter leaves them out"
          description="A second send follows once they have arrived. Readers who only want one send a quarter can be moved to the later list from the readers page, where each reader’s lists are shown with the date of the last send they received."
        >
          <ui.Button size="sm">Open readers</ui.Button>
        </ui.Alert>
      </Case>
    </>
  )
}

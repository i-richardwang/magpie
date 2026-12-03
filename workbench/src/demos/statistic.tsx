import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Statistic'
export const group = 'Data'

const LEADING = [
  { chats: '1', value: '$0.15', tokens: '152.6K', days: '0' },
  { chats: '12', value: '$3.40', tokens: '1.2M', days: '28' },
]

export default function StatisticDemo({ ui }: { ui: Style }) {
  const [shown, setShown] = useState(0)
  const [round, setRound] = useState(0)
  const [queue, setQueue] = useState(64)
  const [read, setRead] = useState(false)
  const leading = LEADING[shown]!
  return (
    <>
      <Case
        title="In a row"
        note="Figures side by side on columns all as wide, as many to a line as fit, each with its name; what it counts small after it."
        layout="wide"
      >
        <ui.StatisticGrid aria-label="Usage">
          <ui.Statistic label="Total tokens" value="1,284,390" />
          <ui.Statistic label="Credits used" value="$42.50" />
          <ui.Statistic label="Pass rate" value="94.1%" />
          <ui.Statistic label="Pass / Fail" value="112" unit="/ 7" />
          <ui.Statistic label="Days active" value="28" unit="d" />
        </ui.StatisticGrid>
      </Case>
      <Case
        title="Leading a page"
        note="The figures a page leads with. A change sets the new figure, which a style may roll to, and moves none beside it."
        layout="wide"
      >
        <ui.StatisticGrid key={round} aria-label="Writing">
          <ui.Statistic size="lg" label="Chats" value={leading.chats} />
          <ui.Statistic size="lg" label="Value" value={leading.value} />
          <ui.Statistic size="lg" label="Total tokens" value={leading.tokens} />
          <ui.Statistic size="lg" label="Days" value={leading.days} unit="d" />
        </ui.StatisticGrid>
        <div className="flex gap-2">
          <ui.Button variant="secondary" size="sm" onClick={() => setShown((shown + 1) % LEADING.length)}>
            Change
          </ui.Button>
          <ui.Button variant="secondary" size="sm" onClick={() => setRound(round + 1)}>
            Show again
          </ui.Button>
        </div>
      </Case>
      <Case title="With a change" note="How far each moved, in what that means, and a word on it." layout="wide">
        <ui.StatisticGrid aria-label="Traffic">
          <ui.Statistic label="Requests" value="18.4k" change="+12%" changeTone="success" hint="vs last week" />
          <ui.Statistic label="Failures" value="1.2%" change="+3%" changeTone="danger" hint="error rate" />
          <ui.Statistic label="Subscriptions" value="1,261" change="-1.8%" hint="last period 1,284" />
          <ui.Statistic label="Queue" value={String(queue)} hint="no change" />
        </ui.StatisticGrid>
        <div className="flex">
          <ui.Button variant="secondary" size="sm" onClick={() => setQueue(queue === 64 ? 1_085 : 64)}>
            Change the queue
          </ui.Button>
        </div>
      </Case>
      <Case title="Leading, with a change" note="The one figure a page leads with, and how it moved.">
        <ui.Statistic
          size="lg"
          label="Active users"
          value="9,227"
          change="+12.4%"
          changeTone="success"
          hint="last period 8,210"
        />
      </Case>
      <Case
        title="While it is read"
        note="Its place held, a figure line tall and six of its characters wide; its name stays; what goes with it waits. As the figures arrive, none moves another."
        layout="wide"
      >
        <ui.StatisticGrid aria-label="This week">
          <ui.Statistic label="Sessions" value={read ? '4,812' : null} />
          <ui.Statistic label="Requests" value={read ? '18.4k' : null} change="+12%" hint="vs last week" />
          <ui.Statistic size="lg" label="Active users" value={read ? '9,227' : null} />
        </ui.StatisticGrid>
        <div className="flex">
          <ui.Button variant="secondary" size="sm" onClick={() => setRead(!read)}>
            {read ? 'Read again' : 'Read them'}
          </ui.Button>
        </div>
      </Case>
    </>
  )
}

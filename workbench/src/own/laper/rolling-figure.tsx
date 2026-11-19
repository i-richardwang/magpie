import { useState } from 'react'

import { Button } from '../../../../registry/ui/laper/button'
import { RollingFigure } from '../../../../registry/ui/laper/rolling-figure'
import { Statistic } from '../../../../registry/ui/laper/statistic'
import { Case } from '../../demo'

export const title = 'Rolling figure'

const FIGURES = [
  { chats: '1', value: '$0.15', tokens: '152.6K', days: '0' },
  { chats: '12', value: '$3.40', tokens: '1.2M', days: '28' },
]

export default function RollingFigureDemo() {
  const [shown, setShown] = useState(0)
  const [credits, setCredits] = useState(110)
  const [round, setRound] = useState(0)
  const figures = FIGURES[shown]!
  return (
    <>
      <Case
        title="Statistics"
        note="Each flips up from where Laper starts it as it first shows: 0, a sum of money from $0.00 (from, laper's own); a change flips only the characters that differ."
        layout="wide"
      >
        <div key={round} className="grid w-full max-w-3xl grid-cols-4 gap-6">
          <Statistic size="lg" value={figures.chats} label="Chats" />
          <Statistic size="lg" value={figures.value} from="$0.00" label="Value" />
          {/* Laper sets the last two figures of the four to the end of their columns. */}
          <div className="text-right [&>div]:items-end">
            <Statistic size="lg" value={figures.tokens} label="Total tokens" />
          </div>
          <div className="text-right [&>div]:items-end">
            <Statistic size="lg" value={figures.days} unit="d" label="Days" />
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShown((shown + 1) % FIGURES.length)}>
            Change
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setRound(round + 1)}>
            Show again
          </Button>
        </div>
      </Case>
      <Case title="In a line" note="A balance in running text, as a menu shows credits beside their name.">
        <span className="flex w-60 items-center justify-between gap-2 p-2 text-caption leading-normal">
          <span>Credits</span>
          <span className="font-semibold tabular-nums">
            <RollingFigure text={String(credits)} />
          </span>
        </span>
        <Button variant="secondary" size="sm" onClick={() => setCredits(credits === 110 ? 1_085 : 110)}>
          Change
        </Button>
      </Case>
    </>
  )
}

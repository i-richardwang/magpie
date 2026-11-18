import { useState } from 'react'

import { Button } from '../../../../registry/ui/laper/button'
import { RollingFigure } from '../../../../registry/ui/laper/rolling-figure'
import { Case } from '../../demo'

export const title = 'Rolling figure'

/** A figure a page leads with, large and light, its name under it, as a statistics dialog sets four in a row. */
function Statistic(props: { text: string; from?: string; unit?: string; label: string; end?: boolean }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${props.end ? 'items-end text-right' : 'items-start'}`}>
      <span className="flex items-baseline gap-1 whitespace-nowrap">
        <span className="text-hero leading-none font-light tabular-nums">
          <RollingFigure text={props.text} from={props.from} />
        </span>
        {props.unit && <span className="text-caption font-light text-ink-2">{props.unit}</span>}
      </span>
      <span className="text-micro text-ink-2">{props.label}</span>
    </div>
  )
}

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
        note="Each flips up from 0 (a sum of money from $0.00) as it first shows; a change flips only the characters that differ."
        layout="wide"
      >
        <div key={round} className="grid w-full max-w-3xl grid-cols-4 gap-6">
          <Statistic text={figures.chats} label="Chats" />
          <Statistic text={figures.value} from="$0.00" label="Value" />
          <Statistic text={figures.tokens} label="Total tokens" end />
          <Statistic text={figures.days} unit="d" label="Days" end />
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

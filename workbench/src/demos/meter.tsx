import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { MeterSize, MeterTone } from '../../../registry/ui/contract/meter'
import { usageTone } from '../../../registry/ui/contract/meter'
import { Case } from '../demo'

export const title = 'Meter'
export const group = 'Status'

const TONES: MeterTone[] = ['success', 'warning', 'danger']
const READINGS = [0, 12, 50, 79, 81, 94, 96, 100]

/** A bar with its figure beside it, as a caller lays one out. */
function Reading(props: { ui: Style; label: string; value: number; max?: number; tone?: MeterTone; size?: MeterSize }) {
  const { ui, label, value, max = 100, tone, size } = props
  return (
    <div className="grid gap-1">
      <div className="flex justify-between text-caption">
        <span className="text-ink-2">{label}</span>
        <span className="text-ink tabular-nums">
          {value} of {max}
        </span>
      </div>
      <ui.Meter aria-label={label} value={value} max={max} tone={tone} size={size} />
    </div>
  )
}

function Adjustable({ ui }: { ui: Style }) {
  const [used, setUsed] = useState(64)
  const step = (by: number) => setUsed(Math.min(100, Math.max(0, used + by)))
  return (
    <>
      <Reading ui={ui} label="Exports used this month" value={used} />
      <div className="flex items-center gap-3">
        <ui.Button size="sm" onClick={() => step(-10)} disabled={used === 0}>
          Less
        </ui.Button>
        <ui.Button size="sm" onClick={() => step(10)} disabled={used === 100}>
          More
        </ui.Button>
        <span className="text-caption text-ink-2">{used}% used, no tone given</span>
      </div>
    </>
  )
}

export default function MeterDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Every tone, in both sizes" layout="stack">
        {TONES.map((tone) => (
          <Reading key={`md ${tone}`} ui={ui} label={`Storage used, ${tone}`} value={70} tone={tone} />
        ))}
        {TONES.map((tone) => (
          <Reading key={`sm ${tone}`} ui={ui} label={`Storage used, ${tone}, small`} value={70} tone={tone} size="sm" />
        ))}
      </Case>
      <Case
        title="No tone given, across the range"
        note="Unless given a tone, it is drawn in the style's plain fill, however full."
        layout="stack"
      >
        {READINGS.map((value) => (
          <Reading key={value} ui={ui} label={`Seats taken at ${value}%`} value={value} />
        ))}
      </Case>
      <Case
        title="A usage meter, its tone read by usageTone"
        note="What is used against a limit: amber from 80%, red from 95%, because its caller asks with usageTone."
        layout="stack"
      >
        {READINGS.map((value) => (
          <Reading key={value} ui={ui} label={`Exports used at ${value}%`} value={value} tone={usageTone(value)} />
        ))}
      </Case>
      <Case title="A reading that changes" layout="stack">
        <Adjustable ui={ui} />
      </Case>
      <Case title="A range of its own" note="12 of 40 seats, and a score of 7 between 1 and 10." layout="stack">
        <Reading ui={ui} label="Seats taken" value={12} max={40} />
        <div className="grid gap-1">
          <span className="text-caption text-ink-2">Report score: 7</span>
          <ui.Meter aria-label="Report score" value={7} min={1} max={10} tone="success" />
        </div>
      </Case>
      <Case title="Small, in a row" note="Placed by a width of 8rem." layout="stack">
        {[
          { team: 'Design', used: 22 },
          { team: 'Sales', used: 86 },
          { team: 'Finance', used: 98 },
        ].map(({ team, used }) => (
          <div key={team} className="flex items-center gap-3">
            <span className="w-20 text-ink">{team}</span>
            <ui.Meter aria-label={`${team} storage used`} value={used} size="sm" className="w-32" />
            <span className="text-caption text-ink-2 tabular-nums">{used}%</span>
          </div>
        ))}
      </Case>
    </>
  )
}

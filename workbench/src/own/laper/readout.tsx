import { Readout, usePointerReadout } from '../../../../registry/ui/laper/readout'
import { Case } from '../../demo'

export const title = 'Readout'

/** A month of daily figures, one series, as a chart over the last 30 days reads them out. */
const DAYS = Array.from({ length: 30 }, (_, index) => {
  const day = new Date(2026, 9, 20 + index)
  return {
    label: `${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`,
    value: Math.round(40_000 + 30_000 * Math.sin(index / 3) + 1_500 * (index % 7)),
  }
})

/** Three series of one moment, for a readout with several rows. */
const SERIES = [
  { id: 'north', label: 'North', color: 'var(--color-data)', value: '84,210' },
  { id: 'south', label: 'South', color: 'var(--color-info)', value: '41,903' },
  { id: 'west', label: 'West', color: 'var(--color-warning)', value: '12,488' },
]

/** A box the size of a small chart, with a mark at the anchor, for a readout held open over it. */
function Plot(props: { children: React.ReactNode; mark: { x: number; y: number }; height?: number }) {
  return (
    <div className="relative w-full max-w-xl border-b border-line" style={{ height: props.height ?? 150 }}>
      <span
        className="absolute size-1.5 -translate-1/2 rounded-full bg-data"
        style={{ left: props.mark.x, top: props.mark.y }}
      />
      {props.children}
    </div>
  )
}

/** A strip of bars read out under the pointer, the readout following from one bar to the next. */
function Following() {
  const { shown, last, handlers } = usePointerReadout((event) => {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - box.left) / box.width) * DAYS.length)
    return index >= 0 && index < DAYS.length ? { index, width: box.width, height: box.height } : null
  })
  const max = Math.max(...DAYS.map((day) => day.value))
  const at = last ?? { index: 0, width: 0, height: 0 }
  const day = DAYS[at.index]!
  const step = 100 / DAYS.length
  return (
    <div className="relative h-40 w-full max-w-xl touch-pan-y" {...handlers}>
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        {DAYS.map((each, index) => (
          <rect
            key={each.label}
            x={`${index * step + step * 0.15}%`}
            width={`${step * 0.7}%`}
            y={`${100 - (each.value / max) * 90}%`}
            height={`${(each.value / max) * 90}%`}
            fill="var(--color-data)"
            fillOpacity={shown === null || shown.index === index ? 1 : 0.4}
          />
        ))}
      </svg>
      <Readout
        open={shown !== null}
        anchor={{ x: ((at.index + 0.5) / DAYS.length) * at.width, y: at.height * (1 - (day.value / max) * 0.9) }}
        title={day.label}
        rows={[{ id: 'tokens', label: 'Tokens', color: 'var(--color-data)', value: day.value.toLocaleString('en-US') }]}
      />
    </div>
  )
}

export default function ReadoutDemo() {
  return (
    <>
      <Case title="Shown" note="Held open over a point, as a chart reads out the day under the pointer.">
        <Plot mark={{ x: 288, y: 100 }}>
          <Readout
            open
            anchor={{ x: 288, y: 100 }}
            title="11-02"
            rows={[{ id: 'tokens', label: 'Tokens', color: 'var(--color-data)', value: '152,551' }]}
          />
        </Plot>
      </Case>
      <Case title="Several series" note="A row for each, in the same order every time.">
        <Plot mark={{ x: 288, y: 110 }}>
          <Readout open anchor={{ x: 288, y: 110 }} title="11-02" rows={SERIES} />
        </Plot>
      </Case>
      <Case title="One picked out" note="The series picked out stays; the rest are pushed back.">
        <Plot mark={{ x: 288, y: 110 }}>
          <Readout
            open
            anchor={{ x: 288, y: 110 }}
            title="11-02"
            rows={SERIES.map((row) => ({ ...row, dimmed: row.id !== 'north' }))}
          />
        </Plot>
      </Case>
      <Case title="With a total" note="The rows added up under a line.">
        <Plot mark={{ x: 288, y: 110 }}>
          <Readout open anchor={{ x: 288, y: 110 }} title="11-02" rows={SERIES} total="138,601" />
        </Plot>
      </Case>
      <Case title="Under the mark" note="No room above: it goes under the mark it reads out.">
        <Plot mark={{ x: 288, y: 16 }} height={120}>
          <Readout
            open
            anchor={{ x: 288, y: 16, below: 4 }}
            title="11-02"
            rows={[{ id: 'tokens', label: 'Tokens', color: 'var(--color-data)', value: '152,551' }]}
          />
        </Plot>
      </Case>
      <Case title="Following the pointer" note="Fades in where it is, follows on a spring, fades out still saying it.">
        <Following />
      </Case>
    </>
  )
}

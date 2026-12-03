import type { StatisticProps } from '../contract/statistic'
import { RollingFigure } from './rolling-figure'
import { Skeleton } from './skeleton'

/** A change's words in its tone's ink: Laper's text-success green for the better, the danger ink for the worse, grey for neither. */
const CHANGE_INKS = {
  neutral: 'text-ink-2',
  success: 'text-ink-success',
  danger: 'text-ink-danger',
}

/**
 * Each size, as Laper sets its figures: the one a page leads with as the Writing stats
 * dialog's (36px light, leading-none), one of a row in the figure step (20px, drawn a little
 * closer); both in tabular digits, the placeholder as wide as a figure usually is, in the
 * middle of the line the figure will fill (figure-line).
 */
const SIZES = {
  md: { figure: 'text-figure tabular-nums', placeholder: 'w-20' },
  lg: { figure: 'text-hero leading-none font-light tabular-nums', placeholder: 'w-36' },
}

/**
 * The contract's Statistic, as Laper's statistics: the figure first, its characters flipping
 * as it changes (a RollingFigure), its unit small, light and grey after it on its baseline, as
 * Laper sets "d" after a count of days; under it the name, 10px and grey. A change is said
 * in its words alone, medium, in its tone's ink (CHANGE_INKS), and the hint after it in grey.
 * `from` is Laper's own: what the figure flips up from as it first shows ("$0.00" for a sum of
 * money, "0" unless given).
 */
export function Statistic(props: StatisticProps & { from?: string | undefined }) {
  const { label, value, unit, change, changeTone = 'neutral', hint, size = 'md', from } = props
  const { figure, placeholder } = SIZES[size]
  const shown = value !== null
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className={`figure-line flex items-baseline gap-1 whitespace-nowrap ${figure}`}>
        {shown ? <RollingFigure text={value} from={from} /> : <Skeleton className={`self-center ${placeholder}`} />}
        {shown && unit && <span className="text-caption font-light text-ink-2">{unit}</span>}
      </span>
      {(label != null || (shown && (change || hint != null))) && (
        <span className="flex flex-col">
          {label != null && <span className="text-micro text-ink-2">{label}</span>}
          {shown && (change || hint != null) && (
            <span className="flex flex-wrap items-center gap-x-2 text-caption">
              {change && <span className={`font-medium tabular-nums ${CHANGE_INKS[changeTone]}`}>{change}</span>}
              {hint != null && <span className="text-ink-2">{hint}</span>}
            </span>
          )}
        </span>
      )}
    </div>
  )
}

import type { StatisticGridProps, StatisticProps } from '../contract/statistic'
import { StatisticGridRoot } from '../contract/statistic'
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
 * closer); both in tabular digits.
 */
const SIZES = {
  md: 'text-figure tabular-nums',
  lg: 'text-hero leading-none font-light tabular-nums',
}

/** A line of a figure set to the end of its column: laid from that end, and from its start while its grid is laid on more than one line. */
const END_LINE = 'justify-end group-data-wrapped/figure:justify-start'

/**
 * A ref for a figure set to the end of its column: marks it `data-wrapped` while the
 * StatisticGrid it stands in lays its figures on more than one line, where it starts its column
 * as the rest do, so the columns' figures line up down the grid and do not zigzag.
 */
function wrapsWithGrid(figure: HTMLElement | null) {
  const item = figure?.parentElement
  const grid = item?.tagName === 'LI' ? item.parentElement : null
  if (!figure || !grid) return
  const observer = new ResizeObserver(() => {
    const first = grid.firstElementChild as HTMLElement
    const last = grid.lastElementChild as HTMLElement
    figure.toggleAttribute('data-wrapped', first.offsetTop !== last.offsetTop)
  })
  observer.observe(grid)
  return () => observer.disconnect()
}

/**
 * The contract's Statistic, as Laper's statistics: the figure first, its characters flipping
 * as it changes (a RollingFigure), its unit small, light and grey after it on its baseline, as
 * Laper sets "d" after a count of days; under it the name, 10px and grey. A change is said
 * in its words alone, medium, in its tone's ink (CHANGE_INKS), and the hint after it in grey.
 *
 * Laper's own:
 * - `from`, what the figure flips up from as it first shows ("$0.00" for a sum of money, "0"
 *   unless given);
 * - `align`, where the figure and its words stand in their column: at its start unless given,
 *   or at its end, as Laper sets the last two of a row of four so the row reads out to both its
 *   edges (D114). The end holds while the figures stand on one line; a grid laid on more starts
 *   it with the rest (wrapsWithGrid).
 */
export function Statistic(props: StatisticProps & { from?: string | undefined; align?: 'start' | 'end' | undefined }) {
  const { label, value, unit, change, changeTone = 'neutral', hint, size = 'md', from, align = 'start' } = props
  const shown = value !== null
  const noted = Boolean(change) || hint != null
  const end = align === 'end'
  return (
    <div
      ref={end ? wrapsWithGrid : undefined}
      className={`group/figure flex min-w-0 flex-col gap-1.5 ${end ? 'items-end text-end data-wrapped:items-start data-wrapped:text-start' : ''}`}
    >
      {/*
        The placeholder is six characters of the figure's own type wide (D113), whatever its
        size, and never wider than its column, in the middle of the line the figure will fill
        (figure-line).
      */}
      <span className={`figure-line flex items-baseline gap-1 whitespace-nowrap ${end ? END_LINE : ''} ${SIZES[size]}`}>
        {shown ? <RollingFigure text={value} from={from} /> : <Skeleton className="w-[6ch] max-w-full self-center" />}
        {shown && unit && <span className="text-caption font-light text-ink-2">{unit}</span>}
      </span>
      {(label != null || noted) && (
        <span className="flex flex-col">
          {label != null && <span className="text-micro text-ink-2">{label}</span>}
          {/* While the figure is read, the change and the hint hold their room unseen and unread, so their arriving moves nothing under them. */}
          {noted && (
            <span
              aria-hidden={shown ? undefined : true}
              className={`flex flex-wrap items-center gap-x-2 text-caption ${end ? END_LINE : ''} ${shown ? '' : 'invisible'}`}
            >
              {change && <span className={`font-medium tabular-nums ${CHANGE_INKS[changeTone]}`}>{change}</span>}
              {hint != null && <span className="text-ink-2">{hint}</span>}
            </span>
          )}
        </span>
      )}
    </div>
  )
}

/**
 * Figures side by side, as Laper's Writing stats dialog lays its four out: on columns all as
 * wide, 24px apart, as many to a line as are 188px at least (D114). The dialog holds them across
 * 930px (980px less its 1px edge and 24px in from each side), where four columns 24px apart fit
 * and a fifth does not for a least width over 166.8px ((930 + 24) / 5 - 24) and up to 214.5px
 * ((930 + 24) / 4 - 24). At 188px a row holds four from 824px to 1036px wide, Laper's 930px in
 * the middle, so a grid as wide as Laper's lays its four columns.
 */
export function StatisticGrid(props: StatisticGridProps) {
  return (
    <StatisticGridRoot
      {...props}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(--spacing(47),100%),1fr))] gap-6"
    />
  )
}

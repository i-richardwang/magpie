import { clsx } from 'clsx'
import { useEffect, useRef } from 'react'

import { hasContent } from '../contract/content'
import type { StatisticGridProps, StatisticProps } from '../contract/statistic'
import { StatisticGridRoot } from '../contract/statistic'
import { RollingFigure } from './rolling-figure'
import { Skeleton } from './skeleton'

/**
 * A figure a reader comes for, drawn by styles/laper2/components/statistic.css as Laper sets its
 * figures: in a row, the figure bold in Laper's number face (Space Grotesk, drawn 2% closer) over
 * its name, 10px grey, as its Usage page sets the balance; leading a page, the name first, 12px
 * medium grey, over the figure, semibold and larger, as Referrals sets its three. Its digits roll
 * as it changes (RollingFigure), what it counts small and grey after it on its baseline. Under
 * them, the change in its tone's ink and the hint in grey, 10px, as Laper's Usage page sets the
 * word under a figure. While the figure is read, Laper's Skeleton fills its line, six of its
 * characters wide.
 *
 * laper2's own:
 * - `from`, what the figure rolls up from as it first shows ("$0.00" for a sum of money, "0"
 *   unless given);
 * - `align`, where the figure and its words stand in their column: at its start unless given, or
 *   at its end, so a row of figures reads out to both its edges. The end holds while the figures
 *   stand on one line; a grid laid on more starts it with the rest (wrapsWithGrid).
 */
export function Statistic(props: StatisticProps & { from?: string | undefined; align?: 'start' | 'end' | undefined }) {
  const { label, value, unit, change, changeTone = 'neutral', hint, size = 'md', from, align = 'start' } = props
  const shown = value !== null
  const noted = Boolean(change) || hasContent(hint)
  const end = useWrapsWithGrid(align === 'end')
  // While the figure is read, the change and the hint hold their room unseen and unread, so their
  // arriving moves nothing round them.
  const held = shown ? undefined : true
  const named = hasContent(label) && <span className="laper2-statistic-label">{label}</span>
  return (
    <div
      ref={end}
      className={clsx('laper2-statistic', `laper2-statistic-${size}`, align === 'end' && 'laper2-statistic-end')}
    >
      {size === 'lg' && named}
      <span className="laper2-statistic-value">
        {shown ? (
          <>
            <RollingFigure text={value} from={from} />
            {unit && <span className="laper2-statistic-unit">{unit}</span>}
          </>
        ) : (
          <Skeleton className="laper2-statistic-skeleton" />
        )}
      </span>
      {size === 'md' && named}
      {noted && (
        <span aria-hidden={held} className={clsx('laper2-statistic-notes', held && 'laper2-statistic-held')}>
          {change && (
            <span className={clsx('laper2-statistic-change', `laper2-statistic-change-${changeTone}`)}>{change}</span>
          )}
          {hasContent(hint) && <span className="laper2-statistic-hint">{hint}</span>}
        </span>
      )}
    </div>
  )
}

/**
 * A ref for a figure set to the end of its column: marks it `data-wrapped` while the
 * StatisticGrid it stands in lays its figures on more than one line, where it starts its column
 * as the rest do, so the columns' figures line up down the grid and do not zigzag.
 */
function useWrapsWithGrid(active: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const figure = ref.current
    const item = figure?.parentElement
    const grid = item?.tagName === 'LI' ? item.parentElement : null
    if (!active || !figure || !grid) return
    const observer = new ResizeObserver(() => {
      const first = grid.firstElementChild as HTMLElement | null
      const last = grid.lastElementChild as HTMLElement | null
      figure.toggleAttribute('data-wrapped', first !== null && last !== null && first.offsetTop !== last.offsetTop)
    })
    observer.observe(grid)
    return () => observer.disconnect()
  }, [active])
  return ref
}

/**
 * Figures side by side, as Laper lays its figures in a row: cells of one plaque, split by
 * hairlines, on columns all as wide, as many to a line as are 188px at least, so a figure
 * arriving or changing moves none beside it.
 */
export function StatisticGrid(props: StatisticGridProps) {
  return <StatisticGridRoot {...props} className="laper2-statistic-grid" />
}

import { clsx } from 'clsx'

import { hasContent } from '../contract/content'
import type { StatisticGridProps, StatisticProps } from '../contract/statistic'
import { StatisticGridRoot } from '../contract/statistic'
import { Skeleton } from './skeleton'

/** A figure written after a currency's sign ("$42.50"): the sign, and the number. */
const SIGNED = /^(\p{Sc})(.+)$/u

/**
 * A figure a reader comes for, drawn by styles/wren/components/statistic.css. One of a row has its
 * name small and grey over the figure, set heavy in tabular digits with its unit small after it on
 * its baseline (a currency's sign before it, as small), and under them the change in its tone's
 * colour and the hint in grey, on one line. The one a page leads with is set larger, its name under
 * it with the change and the hint beside the name. While the figure is read, a breathing block
 * fills its line, six of its characters wide.
 */
export function Statistic(props: StatisticProps) {
  const { label, value, unit, change, changeTone = 'neutral', hint, size = 'md' } = props
  const shown = value !== null
  const [, sign, number = value] = (shown && SIGNED.exec(value)) || []
  const figure = (
    <div className="wren-statistic-value">
      {shown ? (
        <>
          {sign && <span className="wren-statistic-prefix">{sign}</span>}
          <span>{number}</span>
          {unit && <span className="wren-statistic-unit">{unit}</span>}
        </>
      ) : (
        <Skeleton className="wren-statistic-skeleton" />
      )}
    </div>
  )
  const name = hasContent(label) && <span className="wren-statistic-label">{label}</span>
  // While the figure is read, the change and the hint hold their room unseen and unread, so their
  // arriving moves nothing round them.
  const held = shown ? undefined : true
  const notes = (
    <>
      {change && (
        <span
          aria-hidden={held}
          className={clsx(
            'wren-statistic-change',
            `wren-statistic-change-${changeTone}`,
            held && 'wren-statistic-held',
          )}
        >
          {change}
        </span>
      )}
      {hasContent(hint) && (
        <span aria-hidden={held} className={clsx('wren-statistic-hint', held && 'wren-statistic-held')}>
          {hint}
        </span>
      )}
    </>
  )
  const noted = Boolean(change) || hasContent(hint)
  if (size === 'lg')
    return (
      <div className="wren-statistic wren-statistic-lg">
        {figure}
        {(name || noted) && (
          <div className="wren-statistic-title">
            {name}
            {notes}
          </div>
        )}
      </div>
    )
  return (
    <div className="wren-statistic">
      {name}
      {figure}
      {noted && <div className="wren-statistic-foot">{notes}</div>}
    </div>
  )
}

/**
 * Figures side by side, as lobe-ui's dashboard lays out its figures (PageSkeleton's statGrid): on
 * columns all as wide, 12px apart, as many to a line as are 180px at least, so a figure arriving
 * or changing moves none beside it.
 */
export function StatisticGrid(props: StatisticGridProps) {
  return <StatisticGridRoot {...props} className="wren-statistic-grid" />
}

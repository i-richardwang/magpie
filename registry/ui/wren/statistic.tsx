import { clsx } from 'clsx'

import { hasContent } from '../contract/content'
import type { StatisticProps } from '../contract/statistic'
import { Skeleton } from './skeleton'

/** A figure written after a currency's sign ("$42.50"): the sign, and the number. */
const SIGNED = /^(\p{Sc})(.+)$/u

/**
 * A figure a reader comes for, drawn by styles/wren/components/statistic.css. One of a row has its
 * name small and grey over the figure, set heavy in tabular digits with its unit small after it on
 * its baseline (a currency's sign before it, as small), and under them the change in its tone's
 * colour and the hint in grey, on one line. The one a page leads with is set larger, its name under
 * it with the change and the hint beside the name. While the figure is read, a breathing block
 * holds its place.
 */
export function Statistic(props: StatisticProps) {
  const { label, value, unit, change, changeTone = 'neutral', hint, size = 'md' } = props
  const shown = value !== null
  const [, sign, number = value] = (shown && SIGNED.exec(value)) || []
  const figure = shown ? (
    <div className="wren-statistic-value">
      {sign && <span className="wren-statistic-prefix">{sign}</span>}
      <span>{number}</span>
      {unit && <span className="wren-statistic-unit">{unit}</span>}
    </div>
  ) : (
    <Skeleton className="wren-statistic-skeleton" />
  )
  const name = hasContent(label) && <span className="wren-statistic-label">{label}</span>
  const notes = shown && (
    <>
      {change && <span className={clsx('wren-statistic-change', `wren-statistic-change-${changeTone}`)}>{change}</span>}
      {hasContent(hint) && <span className="wren-statistic-hint">{hint}</span>}
    </>
  )
  const noted = shown && (change || hasContent(hint))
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

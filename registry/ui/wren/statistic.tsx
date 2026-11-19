import { clsx } from 'clsx'

import type { StatisticProps } from '../contract/statistic'
import { Skeleton } from './skeleton'

/**
 * A figure a reader comes for, drawn by styles/wren/components/statistic.css. One of a row has
 * its name small and grey over the figure, set heavy in tabular digits with its unit small
 * after it on its baseline, and under them the change in its tone's colour and the hint in
 * grey, on one line. The one a page leads with is set larger, its name under it with the change
 * and the hint beside the name. While the figure is read, a breathing block holds its place.
 */
export function Statistic(props: StatisticProps) {
  const { label, value, unit, change, changeTone = 'neutral', hint, size = 'md' } = props
  const shown = value !== null
  const figure = shown ? (
    <div className="wren-statistic-value">
      <span className="wren-statistic-number">{value}</span>
      {unit && <span className="wren-statistic-unit">{unit}</span>}
    </div>
  ) : (
    <Skeleton className="wren-statistic-skeleton" />
  )
  const name = label != null && <span className="wren-statistic-label">{label}</span>
  const notes = shown && (
    <>
      {change && <span className={clsx('wren-statistic-change', `wren-statistic-change-${changeTone}`)}>{change}</span>}
      {hint != null && <span className="wren-statistic-hint">{hint}</span>}
    </>
  )
  const noted = shown && (change || hint != null)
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
    <div className="wren-statistic wren-statistic-md">
      {name}
      {figure}
      {noted && <div className="wren-statistic-foot">{notes}</div>}
    </div>
  )
}

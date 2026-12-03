import { Toggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'

import { hasContent } from '../contract/content'
import type { LegendItemProps, LegendProps } from '../contract/legend'
import { Truncate, TruncateTrigger } from './truncate'

/** The contract's Legend, drawn by styles/wren/components/legend.css: a list of a chart's series. */
export function Legend({ 'aria-label': label, orientation = 'vertical', children }: LegendProps) {
  return (
    <ul aria-label={label} className={clsx('wren-legend', `wren-legend-${orientation}`)}>
      {children}
    </ul>
  )
}

/** A series' mark, in a legend and a readout: a 10px dot in its colour, edged in it, drawn only. */
export function SeriesDot({ color }: { color: string }) {
  return (
    <svg aria-hidden="true" className="wren-series-dot" viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}

/**
 * An entry of the legend: the series' dot and name, small and grey, then its word and its
 * figure, which in a column stand at the line's end. A name longer than its room is cut, and
 * shown whole on demand (Truncate). One that picks its series out is Base UI's Toggle round
 * it, lit under the pointer; while it is pressed its name is inked a step and the others are
 * pushed back.
 */
export function LegendItem(props: LegendItemProps) {
  const { color, label, value, detail, pressed = false, onPressedChange } = props
  const entry = (
    <>
      <SeriesDot color={color} />
      <span className="wren-legend-label">
        <Truncate>{label}</Truncate>
      </span>
      {(hasContent(value) || hasContent(detail)) && (
        <span className="wren-legend-figures">
          {hasContent(detail) && <span>{detail}</span>}
          {hasContent(value) && <span className="wren-legend-value">{value}</span>}
        </span>
      )}
    </>
  )
  return (
    <li className="wren-legend-entry">
      {onPressedChange ? (
        <TruncateTrigger wraps>
          <Toggle pressed={pressed} onPressedChange={onPressedChange} className="wren-legend-item wren-legend-toggle">
            {entry}
          </Toggle>
        </TruncateTrigger>
      ) : (
        <span className="wren-legend-item">{entry}</span>
      )}
    </li>
  )
}

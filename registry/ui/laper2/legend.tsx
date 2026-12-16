import { Toggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'

import { hasContent } from '../contract/content'
import type { LegendItemProps, LegendProps } from '../contract/legend'
import { Truncate, TruncateTrigger } from './truncate'

// The contract's Legend, drawn by styles/laper2/components/legend.css as Laper's Context page
// names the parts of its token meter: a tile to each series, its dot and name over its figure.

/** The contract's Legend: a list of a chart's series, the tiles under one another beside a chart, or in a row that wraps over or under one. */
export function Legend({ 'aria-label': label, orientation = 'vertical', children }: LegendProps) {
  return (
    <ul aria-label={label} className={clsx('laper2-legend', `laper2-legend-${orientation}`)}>
      {children}
    </ul>
  )
}

/**
 * An entry of the legend, Laper's tile: the series' dot and its name, small and grey, and under
 * them its figure in Laper's mono, then its word. A name longer than its room is cut, and shown
 * whole on demand (Truncate). One that picks its series out is Base UI's Toggle; while one is
 * pressed, the others stand at 40%, as Laper's chart stands the series not chosen.
 */
export function LegendItem(props: LegendItemProps) {
  const { color, label, value, detail, pressed = false, onPressedChange } = props
  const entry = (
    <>
      <span className="laper2-legend-name">
        <span aria-hidden="true" className="laper2-legend-dot" style={{ background: color }} />
        <Truncate>{label}</Truncate>
      </span>
      {hasContent(value) && <span className="laper2-legend-value">{value}</span>}
      {hasContent(detail) && <span className="laper2-legend-detail">{detail}</span>}
    </>
  )
  return (
    <li className="laper2-legend-entry">
      {onPressedChange ? (
        <TruncateTrigger wraps>
          <Toggle
            pressed={pressed}
            onPressedChange={onPressedChange}
            className="laper2-legend-tile laper2-legend-toggle"
          >
            {entry}
          </Toggle>
        </TruncateTrigger>
      ) : (
        <span className="laper2-legend-tile">{entry}</span>
      )}
    </li>
  )
}

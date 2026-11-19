import { Toggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'

import type { LegendItemProps, LegendProps } from '../contract/legend'

/** The contract's Legend, drawn by styles/wren/components/legend.css: a list of a chart's series. */
export function Legend({ 'aria-label': label, orientation = 'vertical', children }: LegendProps) {
  return (
    <ul aria-label={label} className={clsx('wren-legend', `wren-legend-${orientation}`)}>
      {children}
    </ul>
  )
}

/** A series' mark: a 10px dot in its colour, edged in it, drawn only. */
function Dot({ color }: { color: string }) {
  return (
    <svg aria-hidden="true" className="wren-legend-dot" viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}

/**
 * An entry of the legend: the series' dot and name, small and grey, its figure after the name
 * and its word under them. One that picks its series out is Base UI's Toggle round it, lit
 * under the pointer; while it is pressed its name is inked and the others are pushed back.
 */
export function LegendItem(props: LegendItemProps) {
  const { color, label, value, detail, pressed = false, onPressedChange } = props
  const entry = (
    <>
      <span className="wren-legend-line">
        <Dot color={color} />
        <span className="wren-legend-label">{label}</span>
        {value != null && <span className="wren-legend-value">{value}</span>}
      </span>
      {detail != null && <span className="wren-legend-detail">{detail}</span>}
    </>
  )
  return (
    <li className="wren-legend-entry">
      {onPressedChange ? (
        <Toggle
          pressed={pressed}
          onPressedChange={(next) => onPressedChange(next)}
          className="wren-legend-item wren-legend-toggle"
        >
          {entry}
        </Toggle>
      ) : (
        <span className="wren-legend-item">{entry}</span>
      )}
    </li>
  )
}

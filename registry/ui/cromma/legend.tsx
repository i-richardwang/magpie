import { Toggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'

import { hasContent } from '../contract/content'
import type { LegendItemProps, LegendProps } from '../contract/legend'
import { Truncate, TruncateTrigger } from './truncate'

// The contract's Legend, drawn by styles/cromma/components/legend.css as CrommaCode's usage page
// names what its charts draw: a dot, a name and its figure on a line, or, where a figure has a word
// of its own (`detail`), a bar in the series' colour beside the name over the two.

/**
 * The contract's Legend: the entries under one another beside a chart, or in a row that wraps over
 * or under one.
 */
export function Legend({ 'aria-label': label, orientation = 'vertical', children }: LegendProps) {
  return (
    <ul aria-label={label} className={clsx('cromma-legend', `cromma-legend-${orientation}`)}>
      {children}
    </ul>
  )
}

/**
 * An entry of the legend. A name longer than its room is cut, and shown whole on demand
 * (Truncate). One that picks its series out is Base UI's Toggle; while one is pressed, the
 * others are faded.
 */
export function LegendItem(props: LegendItemProps) {
  const { color, label, value, detail, pressed = false, onPressedChange } = props
  const detailed = hasContent(detail)
  const look = clsx('cromma-legend-item', detailed && 'cromma-legend-item-detailed')
  const entry = (
    <>
      <span aria-hidden="true" className="cromma-legend-mark" style={{ background: color }} />
      <span className="cromma-legend-name">
        <Truncate>{label}</Truncate>
      </span>
      {hasContent(value) && <span className="cromma-legend-value">{value}</span>}
      {detailed && <span className="cromma-legend-detail">{detail}</span>}
    </>
  )
  return (
    <li className="cromma-legend-entry">
      {onPressedChange ? (
        <TruncateTrigger wraps>
          <Toggle pressed={pressed} onPressedChange={onPressedChange} className={clsx(look, 'cromma-legend-toggle')}>
            {entry}
          </Toggle>
        </TruncateTrigger>
      ) : (
        <span className={look}>{entry}</span>
      )}
    </li>
  )
}

import { Toggle } from '@base-ui/react/toggle'
import { createContext, use } from 'react'

import type { LegendItemProps, LegendProps } from '../contract/legend'
import type { Orientation } from '../contract/placement'
import { Swatch } from './color'
import { READOUT_ROW } from './readout'
import { Truncate, TruncateTrigger } from './truncate'

/** How the legend lays its entries out, which each entry is drawn for. */
const ORIENTATION = createContext<Orientation>('vertical')

/**
 * Each way of laying the entries out. Beside a chart they stand in columns, as many as fit at
 * 14rem or more, 24px apart and close above one another; over or under one they run in a row
 * that wraps, 12px apart.
 */
const LISTS = {
  vertical: 'grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] content-start gap-x-6 gap-y-0.5',
  horizontal: 'flex flex-wrap gap-x-3 gap-y-1',
}

/** The contract's Legend: a list of a chart's series. */
export function Legend({ 'aria-label': label, orientation = 'vertical', children }: LegendProps) {
  return (
    <ORIENTATION value={orientation}>
      <ul aria-label={label} className={LISTS[orientation]}>
        {children}
      </ul>
    </ORIENTATION>
  )
}

/**
 * An entry of the legend, drawn as the rows of Laper's chart readout, which is how Laper names
 * a chart's series: in a column, the swatch, the name and the figure at the line's end, its
 * word under the name in the same grey; in a row, the swatch, the name and the figure close
 * after it. A name longer than its room is cut, and shown whole on demand (Truncate). One that
 * picks its series out is Base UI's Toggle round it, drawing nothing of its own under the
 * pointer; while one is pressed, the others fade to 40%, as the readout fades a series not
 * picked out (legend-item).
 */
export function LegendItem(props: LegendItemProps) {
  const { color, label, value, detail, pressed = false, onPressedChange } = props
  const orientation = use(ORIENTATION)
  const entry =
    orientation === 'vertical' ? (
      <span className="flex flex-col gap-0.5 py-1">
        <span className={READOUT_ROW}>
          <Swatch color={color} />
          <span className="min-w-0 flex-1 text-ink-2">
            <Truncate>{label}</Truncate>
          </span>
          {value != null && <span className="pl-2 text-ink">{value}</span>}
        </span>
        {detail != null && <span className="pl-3.5 font-mono text-readout text-ink-2 tabular-nums">{detail}</span>}
      </span>
    ) : (
      <span className={`${READOUT_ROW} py-0.5`}>
        <Swatch color={color} />
        <span className="min-w-0 text-ink-2">
          <Truncate>{label}</Truncate>
        </span>
        {value != null && <span className="text-ink">{value}</span>}
        {detail != null && <span className="text-ink-2">{detail}</span>}
      </span>
    )
  return (
    <li className="min-w-0">
      {onPressedChange ? (
        <TruncateTrigger wraps>
          <Toggle
            pressed={pressed}
            onPressedChange={(next) => onPressedChange(next)}
            className="legend-item block w-full cursor-pointer rounded-sm text-left"
          >
            {entry}
          </Toggle>
        </TruncateTrigger>
      ) : (
        entry
      )}
    </li>
  )
}

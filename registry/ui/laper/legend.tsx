import { Toggle } from '@base-ui/react/toggle'
import { createContext, use } from 'react'

import type { LegendItemProps, LegendProps } from '../contract/legend'
import { Swatch } from './color'

/** How the legend lays its entries out, which each entry is drawn for. */
const ORIENTATION = createContext<'horizontal' | 'vertical'>('vertical')

/**
 * Each way of laying the entries out. Beside a chart they stand in columns, as many as fit at
 * 14rem or more, 24px apart and close above one another; over or under one they run in a row
 * that wraps, set in the caption step.
 */
const LISTS = {
  vertical: 'grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] content-start gap-x-6 gap-y-0.5',
  horizontal: 'flex flex-wrap gap-y-1 text-caption',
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
 * An entry of the legend. In a column: the series' swatch, its name in medium weight and its
 * figure on one line, and its word under them in the grey caption, set in from the swatch. In
 * a row: the swatch, the name in grey and the figure. One that picks its series out is Base
 * UI's Toggle round it, lit under the pointer as Laper's rows are and lit more while pressed.
 */
export function LegendItem(props: LegendItemProps) {
  const { color, label, value, detail, pressed = false, onPressedChange } = props
  const orientation = use(ORIENTATION)
  const entry =
    orientation === 'vertical' ? (
      <span className="flex flex-col gap-0.5 px-2 py-1.5">
        <span className="flex w-full items-baseline gap-2.5">
          <Swatch color={color} />
          <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
          {value != null && <span className="font-medium tabular-nums">{value}</span>}
        </span>
        {detail != null && <span className="pl-4.5 text-caption text-ink-2 tabular-nums">{detail}</span>}
      </span>
    ) : (
      <span className="flex items-center gap-1.5 px-2 py-0.5">
        <Swatch color={color} />
        <span className="text-ink-2">{label}</span>
        {value != null && <span className="tabular-nums">{value}</span>}
        {detail != null && <span className="text-ink-2 tabular-nums">{detail}</span>}
      </span>
    )
  return (
    <li className="min-w-0">
      {onPressedChange ? (
        <Toggle
          pressed={pressed}
          onPressedChange={(next) => onPressedChange(next)}
          className="legend-item block w-full cursor-pointer rounded-lg text-left"
        >
          {entry}
        </Toggle>
      ) : (
        entry
      )}
    </li>
  )
}

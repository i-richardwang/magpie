import { clsx } from 'clsx'
import { useLayoutEffect, useRef } from 'react'

import { useLabels } from '../contract/labels'
import type { ReadoutProps } from '../contract/readout'

/** How far the card stands to the side of the point it reads out. */
const OFFSET = 10

/** A series' mark: a 10px dot in its colour, edged in it, drawn only. */
function Dot({ color }: { color: string }) {
  return (
    <svg
      aria-hidden="true"
      className="wren-readout-dot"
      viewBox="0 0 24 24"
      fill={color}
      stroke={color}
      strokeWidth={2}
    >
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}

/**
 * The contract's Readout, drawn by styles/wren/components/readout.css: a raised card headed by
 * what the point is, over a row to each series, its dot and name in grey and its figure at the
 * row's end. It stands at the drawing's top, 10px to the right of the point, or to its left
 * where there is no room on the right, and moves with the point at once; it is there while it
 * is open and gone as it closes.
 */
export function Readout(props: ReadoutProps) {
  const labels = useLabels()
  const { open, anchor, title, rows, total } = props
  const card = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = card.current
    const box = element?.offsetParent
    if (!element || !(box instanceof HTMLElement)) return
    const width = element.offsetWidth
    const right = anchor.x + OFFSET
    const left = right + width <= box.clientWidth ? right : Math.max(0, anchor.x - OFFSET - width)
    element.style.transform = `translate(${left}px, 0)`
  })

  if (!open) return null
  return (
    <div ref={card} className="wren-readout">
      <div className="wren-readout-title">{title}</div>
      <div className="wren-readout-rows">
        {rows.map((row) => (
          <div key={row.id} className={clsx('wren-readout-row', row.dimmed && 'wren-readout-row-dimmed')}>
            <span className="wren-readout-name">
              {row.color && <Dot color={row.color} />}
              <span className="wren-readout-label">{row.label}</span>
            </span>
            <span className="wren-readout-value">{row.value}</span>
          </div>
        ))}
      </div>
      {total !== undefined && (
        <div className="wren-readout-total">
          <span className="wren-readout-label">{labels.total}</span>
          <span className="wren-readout-value">{total}</span>
        </div>
      )}
    </div>
  )
}

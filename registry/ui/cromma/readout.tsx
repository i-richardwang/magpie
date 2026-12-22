import { clsx } from 'clsx'
import { useLayoutEffect, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { ReadoutProps } from '../contract/readout'

/** How far off the point it stands. */
const GAP = 8

/**
 * The contract's Readout, drawn by styles/cromma/components/readout.css as a small CrommaCode
 * popup over a drawing: a heading, a row to each series as its chart's legend names it, and with
 * `total` their sum under a line. It is laid in the nearest positioned ancestor, centred over the
 * point and kept inside its sides; where there is no room above, it stands under the mark
 * (`below`), or keeps to the top. It is at each new point at once, and fades as it comes and goes,
 * still saying what it said.
 */
export function Readout(props: ReadoutProps) {
  const labels = useLabels()
  const { open, anchor, title, rows, total } = props
  const { x, y, below } = anchor
  const card = useRef<HTMLDivElement>(null)
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)

  // Measured at every render: what it says decides how large it is, and so where it stands.
  useLayoutEffect(() => {
    const element = card.current
    const box = element?.offsetParent
    if (!element || !(box instanceof HTMLElement)) return
    const { offsetWidth: width, offsetHeight: height } = element
    const over = y - GAP - height
    const under = below === undefined ? 0 : y + below + GAP
    element.style.left = `${Math.max(0, Math.min(x - width / 2, box.clientWidth - width))}px`
    element.style.top = `${over >= 0 ? over : under}px`
  })

  useLayoutEffect(() => {
    if (open || !present) return
    let reopened = false
    const fading = card.current?.getAnimations?.() ?? []
    Promise.allSettled(fading.map((fade) => fade.finished)).then(() => {
      if (!reopened) setPresent(false)
    })
    return () => {
      reopened = true
    }
  }, [open, present])

  if (!present) return null
  return (
    <div ref={card} data-closed={open ? undefined : ''} className="cromma-readout">
      <div className="cromma-readout-title">{title}</div>
      {rows.map((row) => (
        <div key={row.id} className={clsx('cromma-readout-row', row.dimmed && 'cromma-readout-row-dimmed')}>
          {row.color && <span className="cromma-readout-dot" style={{ background: row.color }} />}
          <span>{row.label}</span>
          <span className="cromma-readout-value">{row.value}</span>
        </div>
      ))}
      {total !== undefined && (
        <div className="cromma-readout-row cromma-readout-total">
          <span>{labels.total}</span>
          <span className="cromma-readout-value">{total}</span>
        </div>
      )}
    </div>
  )
}

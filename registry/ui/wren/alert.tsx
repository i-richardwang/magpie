import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'
import { CircleCheckBig, CircleX, Info, TriangleAlert } from 'lucide-react'

import type { AlertProps } from '../contract/alert'
import { hasContent } from '../contract/content'
import type { Tone } from '../contract/tone'

// A notice in the page, drawn by styles/wren/components/alert.css: a band on a faint tint of
// its tone, edged by a hairline of it, with the tone's mark, the title, the line under it and
// the way forward at its end. A title alone is centred on its mark; with a line under it the
// band is roomier and the mark larger.

// Neutral is a remark worth stopping at, so it wears the warning's triangle in the secondary ink.
const MARKS = {
  neutral: TriangleAlert,
  info: Info,
  success: CircleCheckBig,
  warning: TriangleAlert,
  danger: CircleX,
} satisfies Record<Tone, LucideIcon>

/** The contract's Alert. */
export function Alert(props: AlertProps) {
  const { tone = 'info', title, description, role, className, children } = props
  const Mark = MARKS[tone]
  const detailed = hasContent(description)
  return (
    <div role={role} className={clsx('wren-alert', `wren-alert-${tone}`, detailed && 'wren-alert-detailed', className)}>
      <span aria-hidden="true" className="wren-alert-mark">
        <Mark size={detailed ? 18 : 16} />
      </span>
      <div className="wren-alert-content">
        <div className="wren-alert-title">{title}</div>
        {detailed && <div className="wren-alert-description">{description}</div>}
      </div>
      {hasContent(children) && <div className="wren-alert-action">{children}</div>}
    </div>
  )
}

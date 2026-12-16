import { clsx } from 'clsx'
import type { LucideIcon } from 'lucide-react'
import { CircleCheckBig, CircleX, Info, TriangleAlert } from 'lucide-react'

import type { AlertProps } from '../contract/alert'
import { hasContent } from '../contract/content'
import type { Tone } from '../contract/tone'

// A notice in the page, drawn by styles/laper2/components/alert.css as Laper's sync-error banner
// in each tone's colour: 8-rounded, on a tenth of the tone inside an edge of 40% of it, lifted by
// the small shadow, the tone's 16px mark 2px down beside the words (12px at a relaxed leading),
// and the way forward at its end.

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
  return (
    <div role={role} className={clsx('laper2-alert', `laper2-alert-${tone}`, className)}>
      <span aria-hidden="true" className="laper2-alert-mark">
        <Mark size={16} />
      </span>
      <div className="laper2-alert-content">
        <div className="laper2-alert-title">{title}</div>
        {hasContent(description) && <div className="laper2-alert-description">{description}</div>}
      </div>
      {hasContent(children) && <div className="laper2-alert-action">{children}</div>}
    </div>
  )
}

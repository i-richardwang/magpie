import { clsx } from 'clsx'

import type { StatusProps } from '../contract/status'
import { Tooltip } from './tooltip'
import { Truncate } from './truncate'

// How something stands, drawn by styles/cromma/components/status.css as CrommaCode says it beside a
// page's title ("Running"): a small dot in the tone's colour, then the words, cut short where they
// run past their room and shown whole on demand (Truncate); or the dot alone, whose name shows in
// a tooltip.

/** The contract's Status: a `<span>` that passes on what a `<span>` takes, so it can open a Tooltip. */
export function Status(props: StatusProps) {
  const { tone, icon, className, children, ...rest } = props
  if (children === undefined) {
    return (
      <Tooltip content={rest['aria-label']}>
        <span {...rest} role="img" className={clsx('cromma-status-mark', `cromma-status-${tone}`, className)} />
      </Tooltip>
    )
  }
  return (
    <span {...rest} className={clsx('cromma-status', `cromma-status-${tone}`, className)}>
      <span aria-hidden="true" className="cromma-status-icon">
        {icon ?? <span className="cromma-status-dot" />}
      </span>
      <span className="cromma-status-words">
        <Truncate>{children}</Truncate>
      </span>
    </span>
  )
}

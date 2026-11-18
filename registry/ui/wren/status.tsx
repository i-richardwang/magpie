import { clsx } from 'clsx'

import type { StatusProps } from '../contract/status'
import { Tooltip } from './tooltip'

// How something stands, drawn by styles/wren/components/status.css. With words, a 6px dot in
// the tone's hue (or the icon given, at 12px) and the words in the ink. Alone, the bare dot,
// whose name shows in a tooltip. A change of tone changes the colour, and nothing moves.

/** The contract's Status: a `<span>` that passes on what a `<span>` takes, so it can open a Tooltip. */
export function Status(props: StatusProps) {
  const { tone, icon, className, children, ...rest } = props
  if (children === undefined) {
    return (
      <Tooltip content={rest['aria-label']}>
        <span {...rest} role="img" className={clsx('wren-status-dot-alone', `wren-status-${tone}`, className)} />
      </Tooltip>
    )
  }
  return (
    <span {...rest} className={clsx('wren-status', `wren-status-${tone}`, className)}>
      <span aria-hidden="true" className="wren-status-mark">
        {icon ?? <span className="wren-status-dot" />}
      </span>
      {children}
    </span>
  )
}

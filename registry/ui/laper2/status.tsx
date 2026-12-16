import { clsx } from 'clsx'

import type { StatusProps } from '../contract/status'
import { Tooltip } from './tooltip'
import { Truncate } from './truncate'

// How something stands, drawn by styles/laper2/components/status.css as Laper draws a state:
// with words, its status pill, a fully round wash of the tone's hue at 10% holding a 6px dot and
// the words in the hue, 10px medium, the words cut short where they run past their room and
// shown whole on demand (Truncate); alone, the dot of Laper's status indicator, 8px, whose name
// shows in a tooltip. A change of tone changes the colour, and nothing moves.

/** The contract's Status: a `<span>` that passes on what a `<span>` takes, so it can open a Tooltip. */
export function Status(props: StatusProps) {
  const { tone, icon, className, children, ...rest } = props
  if (children === undefined) {
    return (
      <Tooltip content={rest['aria-label']}>
        <span {...rest} role="img" className={clsx('laper2-status-mark', `laper2-status-${tone}`, className)} />
      </Tooltip>
    )
  }
  return (
    <span {...rest} className={clsx('laper2-status', `laper2-status-${tone}`, className)}>
      <span aria-hidden="true" className="laper2-status-icon">
        {icon ?? <span className="laper2-status-dot" />}
      </span>
      <Truncate>{children}</Truncate>
    </span>
  )
}

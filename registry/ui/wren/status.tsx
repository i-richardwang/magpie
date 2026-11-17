import { clsx } from 'clsx'
import { useState } from 'react'

import type { StatusProps } from '../contract/status'
import type { Tone } from '../contract/tone'
import { Tooltip } from './tooltip'

// How something stands, drawn by styles/wren/components/status.css. With words, a 6px dot in
// the tone's hue (or the icon given, at 12px) and the words in the ink. Alone, the bare dot,
// whose name shows in a tooltip.
//
// A mark whose tone changes while it is on the page grows in anew, from half its size, so the
// change is seen where it happened; one that arrives with the page is still.

/** How many times the tone has changed since the mark arrived; none until the first. */
function useToneChanges(tone: Tone): number {
  const [seen, setSeen] = useState({ changes: 0, tone })
  if (seen.tone !== tone) setSeen({ changes: seen.changes + 1, tone })
  return seen.changes
}

/** The contract's Status: a `<span>` that passes on what a `<span>` takes, so it can open a Tooltip. */
export function Status(props: StatusProps) {
  const { tone, icon, className, children, ...rest } = props
  // The mark is remounted on each change (its key), so it grows in again.
  const changes = useToneChanges(tone)
  const changed = changes > 0 || undefined
  if (children === undefined) {
    return (
      <Tooltip key={changes} content={rest['aria-label']}>
        <span
          {...rest}
          data-changed={changed}
          role="img"
          className={clsx('wren-status-dot-alone', `wren-status-${tone}`, className)}
        />
      </Tooltip>
    )
  }
  return (
    <span {...rest} className={clsx('wren-status', `wren-status-${tone}`, className)}>
      <span key={changes} data-changed={changed} aria-hidden="true" className="wren-status-mark">
        {icon ?? <span className="wren-status-dot" />}
      </span>
      {children}
    </span>
  )
}

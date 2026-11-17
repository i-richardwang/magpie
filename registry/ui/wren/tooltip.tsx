import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

import type { TooltipProps } from '../contract/tooltip'

// A short label, drawn by styles/wren/components/tooltip.css: a small card on the raised
// surface, 6px off what it describes, that rises from that side on a spring as it opens and
// sinks back faster as it goes.

/** How long the pointer rests before it opens, and lingers after leaving before it goes. */
const OPEN_DELAY = 400
const CLOSE_DELAY = 100

/**
 * The element it describes is Base UI's trigger, drawn as that element (`render`), so it keeps
 * its own role, name and behaviour and gains only what opens the tooltip. A tooltip opened
 * within a moment of another closing skips the wait, where a Base UI Tooltip.Provider is
 * around them.
 */
export function Tooltip(props: TooltipProps) {
  const { content, side = 'top', children } = props
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={OPEN_DELAY} closeDelay={CLOSE_DELAY} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={6} className="wren-tooltip-positioner">
          <BaseTooltip.Popup className="wren-tooltip">
            <div className="wren-tooltip-content">{content}</div>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

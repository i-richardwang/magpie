import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

import { keyShortcuts } from '../contract/kbd'
import type { Side } from '../contract/placement'
import type { TooltipProps } from '../contract/tooltip'
import { useTooltipParts } from '../contract/tooltip'
import { Kbd } from './kbd'

// A short label, drawn by styles/laper2/components/tooltip.css: Laper's tooltip, a small card
// outlined in the border, 20px off what it describes with its arrow pointing at it, growing
// from 90% as it opens and back as it goes. A shortcut follows the words in a keycap, as on
// Laper's canvas controls. It opens once the pointer has rested on what it describes for
// 600ms, or as the keys bring the focus there, not on a focus given back.

/**
 * How long the pointer rests before it opens, Laper's 600ms, and lingers after leaving before it
 * goes: not at all. Each trigger is given both (a Truncate's too), as Base UI takes them from
 * the trigger.
 */
export const TOOLTIP_DELAYS = { delay: 600, closeDelay: 0 }

/**
 * The element it describes is Base UI's trigger, drawn as that element (`render`), so it keeps
 * its own role, name and behaviour and gains only what opens the tooltip. A tooltip opened
 * within 300ms of another closing skips the wait (UiProvider's Tooltip.Provider).
 */
export function Tooltip(props: TooltipProps) {
  const { content, side = 'top', keys, children } = props
  const { root } = useTooltipParts()
  return (
    <BaseTooltip.Root {...root}>
      <BaseTooltip.Trigger {...TOOLTIP_DELAYS} aria-keyshortcuts={keys && keyShortcuts(keys)} render={children} />
      <TooltipCard side={side}>
        {keys ? (
          <span className="laper2-tooltip-words">
            {content}
            <Kbd keys={keys} compact />
          </span>
        ) : (
          content
        )}
      </TooltipCard>
    </BaseTooltip.Root>
  )
}

/**
 * The card a tooltip shows, and a Truncate's words whole: what it says, over its arrow, on `side`
 * of what it describes, or of `anchor` where that is not all of it (the words cut in a row),
 * and on the opposite side wherever the window ends too soon. It stands 20px off, as Laper's
 * does: its 10px offset and the arrow's 10px, which Radix adds to it, so the arrow's tip is 12px
 * from what it points at.
 */
export function TooltipCard(props: {
  side?: Side | undefined
  anchor?: BaseTooltip.Positioner.Props['anchor']
  children: React.ReactNode
}) {
  const { side = 'top', anchor, children } = props
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        anchor={anchor}
        sideOffset={20}
        collisionPadding={12}
        className="laper2-tooltip-positioner"
      >
        <BaseTooltip.Popup className="laper2-tooltip">
          {children}
          <BaseTooltip.Arrow className="laper2-tooltip-arrow">
            <TooltipArrow />
          </BaseTooltip.Arrow>
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}

/** Laper's tooltip arrow, tip up: the card's fill, its edge in the light scheme, and its line in the dark one. */
function TooltipArrow() {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" fill="none" aria-hidden="true">
      <path
        d="M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z"
        className="laper2-tooltip-arrow-fill"
      />
      <path
        d="M8.99542 1.85876C9.75604 1.17425 10.9106 1.17422 11.6713 1.85878L16.5281 6.22989C17.0789 6.72568 17.7938 7.00001 18.5349 7.00001L15.89 7L11.0023 2.60207C10.622 2.2598 10.0447 2.2598 9.66436 2.60207L4.77734 7L2.13171 7.00001C2.87284 7.00001 3.58774 6.72568 4.13861 6.22989L8.99542 1.85876Z"
        className="laper2-tooltip-arrow-edge"
      />
      <path
        d="M10.3333 3.34539L5.47654 7.71648C4.55842 8.54279 3.36693 9 2.13172 9H0V8H2.13172C3.11989 8 4.07308 7.63423 4.80758 6.97318L9.66437 2.60207C10.0447 2.25979 10.622 2.2598 11.0023 2.60207L15.8591 6.97318C16.5936 7.63423 17.5468 8 18.5349 8H20V9H18.5349C17.2998 9 16.1083 8.54278 15.1901 7.71648L10.3333 3.34539Z"
        className="laper2-tooltip-arrow-stroke"
      />
    </svg>
  )
}

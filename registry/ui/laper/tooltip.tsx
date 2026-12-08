import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

import { keyShortcuts } from '../contract/kbd'
import type { Side } from '../contract/placement'
import type { TooltipProps } from '../contract/tooltip'
import { useTooltipParts } from '../contract/tooltip'

/**
 * A word on what something means, shown above it once the pointer has rested on it for 600ms
 * (Base UI's wait on the trigger), as Laper's are, or at once as the keys bring the focus to it,
 * and not on a focus given back to it (D107): a small card with an arrow at the trigger, 10px
 * off it. It fades out as it goes (Laper's Radix tooltip; its title tooltip just vanishes). On
 * another side with `side`, its arrow turned to the trigger, and on the opposite one wherever
 * the window ends too soon. A word longer than the card's line (an address) is broken to stay
 * in it (D100). A shortcut (`keys`) is said by the element alone: Laper's tooltips show none.
 */
export function Tooltip(props: TooltipProps) {
  const { root } = useTooltipParts()
  return (
    <BaseTooltip.Root {...root}>
      <BaseTooltip.Trigger aria-keyshortcuts={props.keys && keyShortcuts(props.keys)} render={props.children} />
      <TooltipCard side={props.side}>{props.content}</TooltipCard>
    </BaseTooltip.Root>
  )
}

/**
 * The card a tooltip shows, and a Truncate's words whole: what it says, over its arrow, on `side`
 * of what it describes, or of `anchor` where that is not all of it (the words cut in a row).
 */
export function TooltipCard(props: {
  side?: Side | undefined
  anchor?: BaseTooltip.Positioner.Props['anchor']
  children: React.ReactNode
}) {
  const { side, anchor, children } = props
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner
        side={side}
        anchor={anchor}
        sideOffset={10}
        collisionPadding={12}
        className="z-(--layer-tooltip)"
      >
        <BaseTooltip.Popup className="tooltip flex max-w-70 flex-col px-2.5 py-1.5 text-caption wrap-anywhere">
          {children}
          <BaseTooltip.Arrow className="tooltip-arrow">
            <TooltipArrow />
          </BaseTooltip.Arrow>
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}

/** Laper's tooltip arrow (Ez), tip up: the fill of the card, its edge, and the line drawn in the dark scheme. */
function TooltipArrow() {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" fill="none" aria-hidden="true" className="block">
      <path
        d="M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z"
        fill="var(--color-page)"
      />
      <path
        d="M8.99542 1.85876C9.75604 1.17425 10.9106 1.17422 11.6713 1.85878L16.5281 6.22989C17.0789 6.72568 17.7938 7.00001 18.5349 7.00001L15.89 7L11.0023 2.60207C10.622 2.2598 10.0447 2.2598 9.66436 2.60207L4.77734 7L2.13171 7.00001C2.87284 7.00001 3.58774 6.72568 4.13861 6.22989L8.99542 1.85876Z"
        fill="var(--color-tooltip-arrow-edge)"
      />
      <path
        d="M10.3333 3.34539L5.47654 7.71648C4.55842 8.54279 3.36693 9 2.13172 9H0V8H2.13172C3.11989 8 4.07308 7.63423 4.80758 6.97318L9.66437 2.60207C10.0447 2.25979 10.622 2.2598 11.0023 2.60207L15.8591 6.97318C16.5936 7.63423 17.5468 8 18.5349 8H20V9H18.5349C17.2998 9 16.1083 8.54278 15.1901 7.71648L10.3333 3.34539Z"
        fill="var(--color-tooltip-arrow-stroke)"
      />
    </svg>
  )
}

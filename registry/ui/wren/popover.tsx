import { Popover as BasePopover } from '@base-ui/react/popover'

import type { PopoverProps as ContractProps } from '../contract/popover'

// What a press opens beside its trigger, drawn by styles/wren/components/popover.css: a card
// on the raised surface, 6px off the trigger, holding what it is given inset 12px. It comes in
// from the side it is on as it opens, a little smaller, and goes back faster.

/** How long the pointer rests on the trigger before it opens, and lingers after leaving before it goes, where it opens on hover. */
const HOVER_DELAY = 100

export type PopoverProps = ContractProps & {
  /** It opens as the pointer rests on the trigger too, and goes once the pointer has left both. A press still opens it. */
  openOnHover?: boolean
}

/**
 * The trigger is Base UI's, drawn as the caller's button (`render`), so it keeps its own role
 * and name and gains `aria-expanded` and the `data-pressed` mark a Button reads to stay
 * pressed while the popover is open.
 */
export function Popover(props: PopoverProps) {
  const {
    trigger,
    children,
    'aria-label': name,
    side = 'bottom',
    align = 'center',
    openOnHover = false,
    ...state
  } = props
  return (
    <BasePopover.Root {...state}>
      <BasePopover.Trigger openOnHover={openOnHover} delay={HOVER_DELAY} closeDelay={HOVER_DELAY} render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={6} className="wren-popover-positioner">
          <BasePopover.Popup aria-label={name} className="wren-popover">
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}

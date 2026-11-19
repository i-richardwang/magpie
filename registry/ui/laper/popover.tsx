import { Popover as BasePopover } from '@base-ui/react/popover'

import { useLabels } from '../contract/labels'
import type { PopoverProps } from '../contract/popover'
import { PILL_TRIGGER, PillFace } from './pill'
import { POPUP_LAYER } from './popup'

/**
 * A few controls that open from their trigger, as the cast table's display settings do: the
 * card of a menu, 288px wide and 8px off its trigger, each of `children` a band of its own,
 * 16px in and 12px over and under, a line between each two. Its Fields each take effect as
 * they change (a choice saves on change). Escape and a press outside close it. Unless told
 * otherwise it is lined up with its trigger's end, as Laper opens the display settings and a
 * page header's popovers (from a PopoverPill).
 */
export function Popover(props: PopoverProps) {
  const { trigger, children, 'aria-label': name, side = 'bottom', align = 'end', ...state } = props
  return (
    <BasePopover.Root {...state}>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={8} className={POPUP_LAYER}>
          <BasePopover.Popup
            aria-label={name}
            className="popup flex w-72 max-w-(--available-width) flex-col divide-y divide-line rounded-xl text-caption *:px-4 *:py-3"
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}

/**
 * The pill in a page's header a Popover opens from, held darker while it is open: it shows
 * `label`, the choice made in the popover, and is read out as what it sets, then what it
 * shows (Labels.named).
 */
export function PopoverPill(props: React.ComponentProps<'button'> & { 'aria-label': string; label: string }) {
  const { label, 'aria-label': what, ...rest } = props
  const labels = useLabels()
  return (
    <button type="button" {...rest} aria-label={labels.named(what, label)} className={PILL_TRIGGER}>
      <PillFace label={label} />
    </button>
  )
}

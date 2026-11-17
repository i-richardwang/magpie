import { Popover as BasePopover } from '@base-ui/react/popover'

import { useLabels } from '../contract/labels'
import type { PopoverProps } from '../contract/popover'
import { PILL_TRIGGER, PillFace } from './pill'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'

/**
 * A few controls that open from their trigger, in the card Laper's selects open: `children`,
 * Fields each taking effect as it changes (a choice saves on change), set in a column 16px
 * apart. Escape and a press outside close it. A choice in a page's header opens from a
 * PopoverPill lined up with its end (`align="end"`).
 */
export function Popover(props: PopoverProps) {
  const { trigger, children, 'aria-label': name, side = 'bottom', align = 'center', ...state } = props
  return (
    <BasePopover.Root {...state}>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={POPUP_OFFSET} className={POPUP_LAYER}>
          <BasePopover.Popup aria-label={name} className={`${POPUP_CARD} flex w-72 flex-col gap-4 p-4`}>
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

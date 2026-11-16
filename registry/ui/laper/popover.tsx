import { Popover as BasePopover } from '@base-ui/react/popover'

import { useLabels } from '../contract/labels'
import { PILL_TRIGGER, PillFace } from './pill'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'

/**
 * A few controls that open from a pill in a page's header, for a choice no list holds (a span
 * of days), in the card Laper's selects open. The pill shows `label`; the card, under it at
 * its end, holds `children`: Fields, each taking effect as it changes (a choice saves on
 * change). Escape and a press outside close it. It is read out as what it sets, then what it
 * shows (Labels.named).
 */
export function Popover(props: { 'aria-label': string; label: string; children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <BasePopover.Root>
      <BasePopover.Trigger aria-label={labels.named(props['aria-label'], props.label)} className={PILL_TRIGGER}>
        <PillFace label={props.label} />
      </BasePopover.Trigger>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={POPUP_OFFSET} align="end" className={POPUP_LAYER}>
          <BasePopover.Popup className={`${POPUP_CARD} flex w-72 flex-col gap-4 p-4`}>
            {props.children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}

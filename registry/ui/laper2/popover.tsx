import { Popover as BasePopover } from '@base-ui/react/popover'

import { useLabels } from '../contract/labels'
import { usePopupParts } from '../contract/overlay'
import type { PopoverProps } from '../contract/popover'
import type { ButtonProps } from './button'
import { Button } from './button'
import { ChevronBigDownGlyph } from './glyphs'

// What a press opens beside its trigger, drawn by styles/laper2/components/popover.css: Laper's
// PopoverContent, the menu surface 288px wide, 8px off its trigger and centred on it unless told
// otherwise, each of what it holds a band of its own with a line between each two, as the
// display settings of Laper's tables are laid out. It rises 8px from a little smaller as it
// opens and sinks back as it goes, as a menu does.

/**
 * The trigger is Base UI's, drawn as the caller's button (`render`), so it keeps its own role
 * and name and gains `aria-expanded` and the `data-pressed` mark a Button reads to stay
 * pressed while the popover is open.
 */
export function Popover(props: PopoverProps) {
  const { trigger, children, 'aria-label': name, side = 'bottom', align = 'center', open, onOpenChange } = props
  const { root, popup } = usePopupParts(onOpenChange)
  return (
    <BasePopover.Root open={open} {...root}>
      <BasePopover.Trigger render={trigger} />
      <BasePopover.Portal>
        <BasePopover.Positioner side={side} align={align} sideOffset={8} className="laper2-popover-positioner">
          <BasePopover.Popup
            {...popup}
            aria-label={name}
            className="laper2-chassis laper2-menu-surface laper2-menu-pop laper2-popover"
          >
            {children}
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  )
}

/**
 * The pill in a page's header a Popover opens from, Laper's header pill (a Button of the `pill`
 * look, the small plaque 32px tall on a 12px corner): it shows `label`, the choice made in the
 * popover, and a chevron, and is read out as what it sets, then what it shows (Labels.named).
 */
export function PopoverPill(
  props: Omit<ButtonProps, 'children' | 'className' | 'variant' | 'size' | 'icon' | 'loading' | 'aria-label'> & {
    'aria-label': string
    label: string
  },
) {
  const { label, 'aria-label': what, ...rest } = props
  const labels = useLabels()
  return (
    <Button {...rest} variant="pill" aria-label={labels.named(what, label)} className="laper2-popover-pill">
      {label}
      <span className="laper2-popover-pill-chevron">
        <ChevronBigDownGlyph />
      </span>
    </Button>
  )
}

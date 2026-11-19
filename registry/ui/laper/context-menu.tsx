import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'

import type { ContextMenuProps } from '../contract/context-menu'
import { POPUP_CARD, POPUP_LAYER } from './popup'

// The actions on a thing, opened at the pointer by a right click, as Laper's are on a script
// card in Recents (its Radix ContextMenu): the action menu's card (menu.tsx), 192px wide, its
// corner 2px right of the pointer and level with it, as Radix places it. Its rows are the
// Menu's, MenuItem, MenuLink and MenuSeparator, drawn as an action menu's.

/** Opens `menu` at the pointer on a right click over `children`, which are laid out as if it were not there. */
export function ContextMenu(props: ContextMenuProps) {
  const { menu, children, disabled, open, onOpenChange } = props
  return (
    <BaseContextMenu.Root disabled={disabled} open={open} onOpenChange={onOpenChange}>
      <BaseContextMenu.Trigger className="contents">{children}</BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner side="right" align="start" sideOffset={2} className={POPUP_LAYER}>
          <BaseContextMenu.Popup className={`${POPUP_CARD} max-h-(--available-height) w-48 overflow-y-auto`}>
            {menu}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}

import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'

import type { ContextMenuProps } from '../contract/context-menu'
import { useContextMenuParts } from '../contract/context-menu'
import { menuCard } from './menu'
import { POPUP_LAYER } from './popup'

// The actions on a thing, opened at the pointer by a right click, as Laper's are on a script
// card in Recents (its Radix ContextMenu): the action menu's card (menu.tsx), 192px wide, its
// corner 2px right of the pointer and level with it, as Radix places it. Opened by its keys, it
// stands 2px under what had the focus, at its start (D108). Its rows are the Menu's, MenuItem,
// MenuLink and MenuSeparator, drawn as an action menu's.

/**
 * Opens `menu` at the pointer on a right click over `children`, or by what has the focus there on
 * its keys; `children` are laid out as if it were not there.
 */
export function ContextMenu(props: ContextMenuProps) {
  const { menu, children, disabled, open, onOpenChange } = props
  const { root, trigger, positioner, popup } = useContextMenuParts(onOpenChange)
  return (
    <BaseContextMenu.Root disabled={disabled} open={open} {...root}>
      <BaseContextMenu.Trigger className="contents" {...trigger}>
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner side="right" align="start" sideOffset={2} className={POPUP_LAYER} {...positioner}>
          <BaseContextMenu.Popup {...popup} className={menuCard('actions')}>
            {menu}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}

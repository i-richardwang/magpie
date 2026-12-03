import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'

import type { ContextMenuProps } from '../contract/context-menu'
import { useContextMenuParts } from '../contract/context-menu'

// The actions on a thing, opened at the pointer by a right click: a Menu's card and rows
// (menu.tsx, styles/wren/components/menu.css), its corner 2px right of the pointer and 6px
// under it, there at once and gone at once (styles/wren/components/context-menu.css). Opened by
// its keys, it stands 6px under what had the focus, at its start, as a Menu under its trigger
// (D79).

/**
 * Opens `menu` at the pointer on a right click over `children`, or by what has the focus there on
 * its keys; `children` are laid out as if it were not there.
 */
export function ContextMenu(props: ContextMenuProps) {
  const { menu, children, disabled, open, onOpenChange } = props
  const { root, trigger, positioner, popup } = useContextMenuParts(onOpenChange)
  return (
    <BaseContextMenu.Root disabled={disabled} open={open} {...root}>
      <BaseContextMenu.Trigger className="wren-context-menu-area" {...trigger}>
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner sideOffset={6} className="wren-menu-positioner" {...positioner}>
          <BaseContextMenu.Popup {...popup} className="wren-menu wren-context-menu">
            {menu}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}

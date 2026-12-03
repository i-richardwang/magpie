import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'

import type { ContextMenuProps } from '../contract/context-menu'
import { usePopupParts } from '../contract/overlay'

// The actions on a thing, opened at the pointer by a right click: a Menu's card and rows
// (menu.tsx, styles/wren/components/menu.css), its corner 2px right of the pointer and 6px
// under it, there at once and gone at once (styles/wren/components/context-menu.css).

/** Opens `menu` at the pointer on a right click over `children`, which are laid out as if it were not there. */
export function ContextMenu(props: ContextMenuProps) {
  const { menu, children, disabled, open, onOpenChange } = props
  const { root, popup } = usePopupParts(onOpenChange)
  return (
    <BaseContextMenu.Root disabled={disabled} open={open} {...root}>
      <BaseContextMenu.Trigger className="wren-context-menu-area">{children}</BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner sideOffset={6} className="wren-menu-positioner">
          <BaseContextMenu.Popup {...popup} className="wren-menu wren-context-menu">
            {menu}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}

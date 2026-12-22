import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'

import type { ContextMenuProps } from '../contract/context-menu'
import { useContextMenuParts } from '../contract/context-menu'
import { MenuRows } from './menu'

// The actions on a thing, opened at the pointer by a right click, as CrommaCode opens a session's:
// a Menu's card and rows (menu.tsx, styles/cromma/parts/menu.css), at least 240px wide, its corner
// at the pointer (styles/cromma/components/context-menu.css). Opened by its keys, it stands 4px
// under what had the focus, at its start.

/**
 * Opens `menu` at the pointer on a right click over `children`, or by what has the focus there on
 * its keys; `children` are laid out as if it were not there.
 */
export function ContextMenu(props: ContextMenuProps) {
  const { menu, children, disabled, open, onOpenChange } = props
  const { root, trigger, positioner, popup } = useContextMenuParts(onOpenChange)
  return (
    <BaseContextMenu.Root disabled={disabled} open={open} {...root}>
      <BaseContextMenu.Trigger className="cromma-context-menu-area" {...trigger}>
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner
          side="right"
          align="start"
          sideOffset={'anchor' in positioner ? 4 : 0}
          alignOffset={0}
          className="cromma-menu-positioner"
          {...positioner}
        >
          <BaseContextMenu.Popup {...popup} className="cromma-menu-surface cromma-menu cromma-context-menu">
            <MenuRows>{menu}</MenuRows>
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}

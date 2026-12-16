import { ContextMenu as BaseContextMenu } from '@base-ui/react/context-menu'

import type { ContextMenuProps } from '../contract/context-menu'
import { useContextMenuParts } from '../contract/context-menu'

// The actions on a thing, opened at the pointer by a right click, as Laper's ContextMenu is: a
// Menu's card and rows (menu.tsx, styles/laper2/parts/menu.css), at least 172px wide, its icons
// 14px, its corner 2px right of the pointer and 4px under it, growing from 94% as it opens and
// shrinking to 96% as it goes (styles/laper2/components/context-menu.css). Opened by its keys,
// it stands 2px under what had the focus, at its start.

/**
 * Opens `menu` at the pointer on a right click over `children`, or by what has the focus there on
 * its keys; `children` are laid out as if it were not there.
 */
export function ContextMenu(props: ContextMenuProps) {
  const { menu, children, disabled, open, onOpenChange } = props
  const { root, trigger, positioner, popup } = useContextMenuParts(onOpenChange)
  return (
    <BaseContextMenu.Root disabled={disabled} open={open} {...root}>
      <BaseContextMenu.Trigger className="laper2-context-menu-area" {...trigger}>
        {children}
      </BaseContextMenu.Trigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner
          side="right"
          align="start"
          sideOffset={2}
          alignOffset={4}
          collisionPadding={12}
          className="laper2-menu-positioner"
          {...positioner}
        >
          <BaseContextMenu.Popup
            {...popup}
            className="laper2-chassis laper2-menu-surface laper2-menu laper2-context-menu"
          >
            {menu}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.Root>
  )
}

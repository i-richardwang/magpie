import type { ContextMenu } from '@base-ui/react/context-menu'

// The actions on a thing, opened where the pointer is, in every style: Base UI's ContextMenu,
// which a style dresses. A right click on the area it covers (a long press on a touch screen)
// opens it at the pointer; the area is laid out as if the menu were not there, so it covers a
// card or a row as it stands. Its rows are a Menu's (MenuItem, MenuLink, MenuSeparator, and
// what a style adds to a Menu), as Base UI's ContextMenu is made of its Menu's parts, so a row
// does here what it does in a Menu: the arrow keys move through them, typing a row's first
// letters goes to it, Enter chooses, and choosing one or Escape closes the menu. While open it
// is modal: a press outside only closes it. The same actions should also be reached without a
// right click (a Menu from a "…" button), which no keyboard or screen reader can make.

export interface ContextMenuProps {
  /** Its rows: MenuItem, MenuLink, MenuSeparator, and what the style's Menu adds. */
  menu: React.ReactNode
  /** The area a right click opens it over: a card, a row, laid out as it would be without it. */
  children: React.ReactNode
  /** A right click on the area opens nothing of this, and the browser's own menu shows. */
  disabled?: boolean | undefined
  /** Whether it is open, where the app holds that; it opens and closes by itself unless given. */
  open?: boolean | undefined
  /** It was opened or closed, by a right click, a choice, Escape or a press outside: whether it is open now. */
  onOpenChange?: ContextMenu.Root.Props['onOpenChange'] | undefined
}

declare module './components' {
  interface Contract {
    ContextMenu: ContextMenuProps
  }
}

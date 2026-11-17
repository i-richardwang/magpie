import type { Menu } from '@base-ui/react/menu'
import type { Separator } from '@base-ui/react/separator'

// A list of actions opened from a button, in every style: Base UI's Menu, which a style
// dresses. It is composed as Base UI's is, the caller writing its rows (MenuItem, MenuLink,
// MenuSeparator) inside it, so a row can be a typed link of the app's router or anything a
// style adds. To a keyboard and a screen reader the trigger is a button that says it opens a
// menu and whether it is open; the menu is a `menu`, each row a `menuitem`. The arrow keys
// move through the rows, typing a row's first letters goes to it, Enter chooses, and Escape
// closes it and gives focus back to the trigger. While open it is modal, as Base UI has it: a
// press outside only closes it, and lands on nothing under it.

/** The side of its trigger a menu opens on; it turns to the other where the window ends too soon. */
export type MenuSide = 'top' | 'right' | 'bottom' | 'left'

/** Which edge of its trigger a menu lines up with, along the side it opens on. */
export type MenuAlign = 'start' | 'center' | 'end'

export interface MenuProps {
  /**
   * The one button that opens it, which keeps its own role, name and look and gains what says
   * it opens a menu: a style's Button, or a `<button>`. It must draw a native `<button>`, and a
   * component given here passes on the props and the ref it is handed to it.
   */
  trigger: React.ReactElement
  /** Its rows: MenuItem, MenuLink, MenuSeparator, and what the style adds. */
  children: React.ReactNode
  /** `bottom` unless given. */
  side?: MenuSide
  /** `start` unless given. */
  align?: MenuAlign
  /** Whether it is open, where the app holds that; it opens and closes by itself unless given. */
  open?: boolean
  /** It was opened or closed, by its trigger, a choice, Escape or a press outside: whether it is open now. */
  onOpenChange?: Menu.Root.Props['onOpenChange']
}

/** What a row does: an action among others (`action`), or one that cannot be undone (`danger`). */
export type MenuItemVariant = 'action' | 'danger'

/**
 * One action, Base UI's Menu.Item, so it takes what that takes, less what would redraw it.
 * Choosing it calls `onClick` and closes the menu (unless `closeOnClick` is false); a
 * disabled one is still reached by the arrow keys, so it is found and read, and does nothing.
 */
export interface MenuItemProps extends Omit<Menu.Item.Props, 'className' | 'style' | 'render' | 'nativeButton'> {
  /** What it is called, shown on it. Where that is not plain text, `label` says what typing finds it by. */
  children: React.ReactNode
  /** Drawn beside the label, which the row sizes. */
  icon?: React.ReactNode
  /** `action` unless given. */
  variant?: MenuItemVariant
}

/**
 * A row that takes the viewer elsewhere: Base UI's Menu.LinkItem, an `<a>` (`href`), or the
 * router's link in its place (`render`), as ButtonLink is, so going from page to page stays
 * the router's. It closes the menu as it is followed unless `closeOnClick` is false.
 */
export interface MenuLinkProps extends Omit<Menu.LinkItem.Props, 'className' | 'style'> {
  /** What it is called, shown on it. */
  children: React.ReactNode
  /** Drawn beside the label, which the row sizes. */
  icon?: React.ReactNode
}

/** A line between groups of rows, Base UI's Separator, said by a screen reader as one. */
export interface MenuSeparatorProps extends Omit<Separator.Props, 'className' | 'style' | 'render'> {}

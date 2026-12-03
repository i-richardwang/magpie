import { Menu as BaseMenu } from '@base-ui/react/menu'
import { clsx } from 'clsx'
import { Check } from 'lucide-react'

import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from '../contract/menu'
import { usePopupParts } from '../contract/overlay'

// A menu, drawn by styles/wren/components/menu.css: a card on the raised surface, 6px off its
// trigger, its rows lit in a faint fill as the pointer or the keys reach them. It unfolds from
// its trigger as it opens and folds back faster as it goes. Where any row has an icon, every
// row keeps the icon's room, so the labels line up (the sheet does this with :has()).

/**
 * The trigger is Base UI's, drawn as the button given (`render`), so it keeps its own role,
 * name and look and is marked `data-pressed` while its menu is open, which a wren Button reads
 * to stay pressed.
 */
export function Menu(props: MenuProps) {
  const { trigger, children, side = 'bottom', align = 'start', open, onOpenChange } = props
  const { root, popup } = usePopupParts(onOpenChange)
  return (
    <BaseMenu.Root open={open} {...root}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side={side} align={align} sideOffset={6} className="wren-menu-positioner">
          <BaseMenu.Popup {...popup} className="wren-menu">
            {children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  )
}

/** A row's icon, at 14px in its own colour, and its label, cut short with an ellipsis where the row is too narrow. */
function RowContent({ icon, children }: { icon?: React.ReactNode | undefined; children: React.ReactNode }) {
  return (
    <>
      {icon && <span className="wren-menu-icon">{icon}</span>}
      <span className="wren-menu-label">{children}</span>
    </>
  )
}

/** One action. A destructive one (`variant="danger"`) is in the danger colour, lit in its faint ground. */
export function MenuItem(props: MenuItemProps) {
  const { icon, variant = 'action', children, ...rest } = props
  return (
    <BaseMenu.Item {...rest} className={clsx('wren-menu-item', variant === 'danger' && 'wren-menu-item-danger')}>
      <RowContent icon={icon}>{children}</RowContent>
    </BaseMenu.Item>
  )
}

/** A row that takes the viewer elsewhere, drawn as an action is: an `<a>`, or the router's link through `render`. */
export function MenuLink(props: MenuLinkProps) {
  const { icon, children, ...rest } = props
  return (
    <BaseMenu.LinkItem closeOnClick {...rest} className="wren-menu-item">
      <RowContent icon={icon}>{children}</RowContent>
    </BaseMenu.LinkItem>
  )
}

/** A hairline between groups of rows. */
export function MenuSeparator(props: MenuSeparatorProps) {
  return <BaseMenu.Separator {...props} className="wren-menu-separator" />
}

/** A heading over a group, small and in capitals, which names the group to a screen reader. */
function GroupLabel({ children }: { children: React.ReactNode }) {
  return <BaseMenu.GroupLabel className="wren-menu-group-label">{children}</BaseMenu.GroupLabel>
}

/** Rows that belong together under a heading, Base UI's Menu.Group. */
export function MenuGroup(props: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <BaseMenu.Group>
      <GroupLabel>{props.label}</GroupLabel>
      {props.children}
    </BaseMenu.Group>
  )
}

/** A tick in the icon's room, shown while its row is checked. */
const TICK = <Check aria-hidden="true" />

/**
 * A setting turned on and off from the menu, Base UI's Menu.CheckboxItem: a `menuitemcheckbox`
 * that says whether it is checked, ticked in the icon's room while it is. The menu stays open,
 * so several can be turned in turn.
 */
export function MenuCheckboxItem(
  props: Omit<BaseMenu.CheckboxItem.Props, 'className' | 'style' | 'render' | 'nativeButton'> & {
    children: React.ReactNode
  },
) {
  const { children, ...rest } = props
  return (
    <BaseMenu.CheckboxItem {...rest} className="wren-menu-item">
      <span className="wren-menu-icon">
        <BaseMenu.CheckboxItemIndicator className="wren-menu-tick">{TICK}</BaseMenu.CheckboxItemIndicator>
      </span>
      <span className="wren-menu-label">{children}</span>
    </BaseMenu.CheckboxItem>
  )
}

/**
 * One choice of a few made from the menu, Base UI's Menu.RadioGroup: `value`, `onValueChange`,
 * and its MenuRadioItems, under a heading where `label` is given.
 */
export function MenuRadioGroup(
  props: Omit<BaseMenu.RadioGroup.Props, 'className' | 'style' | 'render'> & { label?: React.ReactNode | undefined },
) {
  const { label, children, ...rest } = props
  return (
    <BaseMenu.RadioGroup {...rest}>
      {label && <GroupLabel>{label}</GroupLabel>}
      {children}
    </BaseMenu.RadioGroup>
  )
}

/**
 * One choice in a MenuRadioGroup, Base UI's Menu.RadioItem: a `menuitemradio` that says whether
 * it is chosen, ticked in the icon's room while it is. The menu stays open.
 */
export function MenuRadioItem(
  props: Omit<BaseMenu.RadioItem.Props, 'className' | 'style' | 'render' | 'nativeButton'> & {
    children: React.ReactNode
  },
) {
  const { children, ...rest } = props
  return (
    <BaseMenu.RadioItem {...rest} className="wren-menu-item">
      <span className="wren-menu-icon">
        <BaseMenu.RadioItemIndicator className="wren-menu-tick">{TICK}</BaseMenu.RadioItemIndicator>
      </span>
      <span className="wren-menu-label">{children}</span>
    </BaseMenu.RadioItem>
  )
}

/** The mark at a submenu's row's end: a small solid triangle pointing to where its menu opens. */
const SUBMENU_ARROW = (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinejoin="round"
  >
    <path d="M6 5l4 3-4 3z" />
  </svg>
)

/**
 * A row that opens a menu of its own beside it, Base UI's Menu.SubmenuRoot: on a rest of the
 * pointer, a press, or the arrow key toward it, and closed by the one away. It shows a triangle
 * at its end and stays lit while its menu is open, which lines up with it and appears at once.
 */
export function Submenu(props: {
  /** What the row is called. */
  label: React.ReactNode
  icon?: React.ReactNode | undefined
  disabled?: boolean | undefined
  /** The rows of the menu it opens. */
  children: React.ReactNode
}) {
  return (
    <BaseMenu.SubmenuRoot>
      <BaseMenu.SubmenuTrigger disabled={props.disabled} className="wren-menu-item">
        <RowContent icon={props.icon}>{props.label}</RowContent>
        <span className="wren-menu-arrow">{SUBMENU_ARROW}</span>
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner alignOffset={-4} sideOffset={-1} className="wren-menu-positioner">
          <BaseMenu.Popup className="wren-menu wren-menu-submenu">{props.children}</BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  )
}

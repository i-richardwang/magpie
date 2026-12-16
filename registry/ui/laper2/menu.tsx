import { Menu as BaseMenu } from '@base-ui/react/menu'
import { clsx } from 'clsx'
import { createContext, use } from 'react'

import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from '../contract/menu'
import { usePopupParts } from '../contract/overlay'
import { Avatar } from './avatar'
import { ChevronBigRightGlyph, ChevronRightGlyph, TickGlyph } from './glyphs'

// A list of actions opened from a trigger, drawn by styles/laper2/parts/menu.css: Laper's
// DropdownMenu, its card the menu surface (chassis paper, 24px corners) 4px off the trigger, its
// rows 32px tall and a pixel apart, lit by a tint of the ink under the pointer or the keys. It
// rises 8px from a little smaller as it opens and sinks back as it goes. In its other kind it
// is the account menu, as Laper's: wider, its icons smaller and nearer their labels, under a
// header naming who is signed in.

type MenuKind = 'actions' | 'account'

const KIND = createContext<MenuKind>('actions')

/**
 * The trigger is Base UI's, drawn as the button given (`render`), so it keeps its own role,
 * name and look and is marked `data-pressed` while its menu is open, which a laper2 Button reads
 * to stay pressed.
 */
export function Menu(
  props: MenuProps & {
    /** Which of Laper's menus it is drawn as: an action menu (the default) or the account menu. */
    kind?: MenuKind | undefined
  },
) {
  const { trigger, children, side = 'bottom', align = 'start', open, onOpenChange, kind = 'actions' } = props
  const { root, popup } = usePopupParts(onOpenChange)
  return (
    <BaseMenu.Root open={open} {...root}>
      <BaseMenu.Trigger render={trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner side={side} align={align} sideOffset={4} className="laper2-menu-positioner">
          <BaseMenu.Popup
            {...popup}
            className={clsx(
              'laper2-chassis laper2-menu-surface laper2-menu-pop laper2-menu',
              kind === 'account' && 'laper2-menu-account',
            )}
          >
            <KIND value={kind}>{children}</KIND>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  )
}

/** A row's icon, in the row's ink, then its label, wrapping whole where the row is too narrow. */
function RowContent({ icon, children }: { icon?: React.ReactNode | undefined; children: React.ReactNode }) {
  return (
    <>
      {icon && <span className="laper2-menu-icon">{icon}</span>}
      <span className="laper2-menu-label">{children}</span>
    </>
  )
}

/** One action. A destructive one (`variant="danger"`) is in danger's ink, as Laper's Delete rows are. */
export function MenuItem(props: MenuItemProps) {
  const { icon, variant = 'action', children, ...rest } = props
  return (
    <BaseMenu.Item {...rest} className={clsx('laper2-menu-item', variant === 'danger' && 'laper2-menu-item-danger')}>
      <RowContent icon={icon}>{children}</RowContent>
    </BaseMenu.Item>
  )
}

/** A row that takes the viewer elsewhere, drawn as an action is: an `<a>`, or the router's link through `render`. */
export function MenuLink(props: MenuLinkProps) {
  const { icon, children, ...rest } = props
  return (
    <BaseMenu.LinkItem closeOnClick {...rest} className="laper2-menu-item">
      <RowContent icon={icon}>{children}</RowContent>
    </BaseMenu.LinkItem>
  )
}

/** A line between groups of rows, the border's, running to the card's inner edges. */
export function MenuSeparator(props: MenuSeparatorProps) {
  return <BaseMenu.Separator {...props} className="laper2-menu-separator" />
}

/**
 * Who the account menu belongs to, at its head, as Laper heads it: their avatar (the porthole of
 * their name where none is given), their name in semibold, whole over as many lines as it takes,
 * and under it what they are signed up to (`plan`). Given where it leads (`href`, or the
 * router's link through `render`) or what it does (`onClick`), as Laper's opens the account's
 * settings, it is a row of the menu, with a chevron at its end; otherwise it only says who it
 * is. In an action menu it is drawn the same.
 */
export function MenuHeader(props: {
  name: string
  avatar: React.ReactNode
  plan?: React.ReactNode | undefined
  href?: string | undefined
  render?: BaseMenu.LinkItem.Props['render'] | undefined
  onClick?: ((event: React.MouseEvent<HTMLElement>) => void) | undefined
}) {
  const { name, avatar, plan, href, render, onClick } = props
  const content = (
    <>
      {avatar == null ? <Avatar name={name} /> : <Avatar name={name}>{avatar}</Avatar>}
      <span className="laper2-menu-header-words">
        <span className="laper2-menu-header-name">{name}</span>
        {plan && <span className="laper2-menu-header-plan">{plan}</span>}
      </span>
    </>
  )
  const row = 'laper2-menu-header-row laper2-menu-header-pressable'
  return (
    <div className="laper2-menu-header">
      {href !== undefined || render !== undefined ? (
        <BaseMenu.LinkItem closeOnClick href={href} render={render} onClick={onClick} className={row}>
          {content}
          <span className="laper2-menu-header-chevron">
            <ChevronRightGlyph />
          </span>
        </BaseMenu.LinkItem>
      ) : onClick ? (
        <BaseMenu.Item onClick={onClick} className={row}>
          {content}
          <span className="laper2-menu-header-chevron">
            <ChevronRightGlyph />
          </span>
        </BaseMenu.Item>
      ) : (
        <div className="laper2-menu-header-row">{content}</div>
      )}
    </div>
  )
}

/** A heading over a group, in the secondary ink, as Laper heads a menu's groups, which names the group to a screen reader. */
function GroupLabel({ children }: { children: React.ReactNode }) {
  return <BaseMenu.GroupLabel className="laper2-menu-group-label">{children}</BaseMenu.GroupLabel>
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

/** Laper's radio dot, a filled circle 8px across. */
const DOT = (
  <svg aria-hidden="true" viewBox="0 0 8 8" fill="currentColor">
    <circle cx="4" cy="4" r="4" />
  </svg>
)

/**
 * A setting turned on and off from the menu, Base UI's Menu.CheckboxItem, drawn as Laper's
 * menu kit draws its checkbox row: a `menuitemcheckbox` that says whether it is checked, its
 * label 32px in and its tick in the room before it while it is. The menu stays open, so
 * several can be turned in turn.
 */
export function MenuCheckboxItem(
  props: Omit<BaseMenu.CheckboxItem.Props, 'className' | 'style' | 'render' | 'nativeButton'> & {
    children: React.ReactNode
  },
) {
  const { children, ...rest } = props
  return (
    <BaseMenu.CheckboxItem {...rest} className="laper2-menu-item laper2-menu-item-inset">
      <span className="laper2-menu-indicator">
        <BaseMenu.CheckboxItemIndicator className="laper2-menu-tick">
          <TickGlyph />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className="laper2-menu-label">{children}</span>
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
 * One choice in a MenuRadioGroup, Base UI's Menu.RadioItem, drawn as Laper's kit draws its
 * radio row: a `menuitemradio` that says whether it is chosen, its dot in the room before its
 * label while it is. The menu stays open.
 */
export function MenuRadioItem(
  props: Omit<BaseMenu.RadioItem.Props, 'className' | 'style' | 'render' | 'nativeButton'> & {
    children: React.ReactNode
  },
) {
  const { children, ...rest } = props
  return (
    <BaseMenu.RadioItem {...rest} className="laper2-menu-item laper2-menu-item-inset">
      <span className="laper2-menu-indicator">
        <BaseMenu.RadioItemIndicator className="laper2-menu-dot">{DOT}</BaseMenu.RadioItemIndicator>
      </span>
      <span className="laper2-menu-label">{children}</span>
    </BaseMenu.RadioItem>
  )
}

/**
 * A row that opens a menu of its own beside it, Base UI's Menu.SubmenuRoot, as Laper's
 * DropdownMenuSub: on a rest of the pointer, a press, or the arrow key toward it, and closed by
 * the one away. It shows a chevron at its end and stays lit while its menu is open, which
 * slides in 10px from towards the row.
 */
export function Submenu(props: {
  /** What the row is called. */
  label: React.ReactNode
  icon?: React.ReactNode | undefined
  disabled?: boolean | undefined
  /** The rows of the menu it opens. */
  children: React.ReactNode
}) {
  const kind = use(KIND)
  return (
    <BaseMenu.SubmenuRoot>
      <BaseMenu.SubmenuTrigger disabled={props.disabled} className="laper2-menu-item">
        <RowContent icon={props.icon}>{props.label}</RowContent>
        <span className="laper2-menu-arrow">
          <ChevronBigRightGlyph />
        </span>
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner alignOffset={-7} sideOffset={4} className="laper2-menu-positioner">
          <BaseMenu.Popup
            className={clsx(
              'laper2-chassis laper2-menu-surface laper2-menu laper2-menu-submenu',
              kind === 'account' && 'laper2-menu-account',
            )}
          >
            {props.children}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  )
}

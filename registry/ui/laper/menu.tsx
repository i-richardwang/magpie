import { Menu as BaseMenu } from '@base-ui/react/menu'
import { createContext, use } from 'react'

import type { MenuItemProps, MenuLinkProps, MenuProps, MenuSeparatorProps } from '../contract/menu'
import { usePopupParts } from '../contract/overlay'
import { Avatar } from './avatar'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'

// A list of actions opened from a trigger, as Laper's menus are, in its two kinds: the action
// menus (DropdownMenu, yu / vu: the card "…" menus, the editor's project menu), 192px wide, an
// action longer than that wrapping whole (D119), each icon before its action, rows on the 12px
// type's own line; and the account menu (its user menu), 256px wide and 8px off its card, under
// a header naming who is signed in, each icon at the row's end, rows on an 18px line
// (leading-normal), so 34px tall. Drawn by the popup recipe (recipes/popup.css). Unlike
// Laper's, Escape and a chosen action return focus to the trigger (D6), and the arrow keys move
// through the actions.

type MenuKind = 'actions' | 'account'

const KIND = createContext<MenuKind>('actions')

/**
 * Each kind's card, its gap to the trigger, and its rows: an action menu's lit in the hover
 * grey under the pointer or the keys (vu's hover:bg-accent focus:bg-accent), the account
 * menu's in the tray's; the hand over both, as Laper's rows show it.
 */
const KINDS: Record<MenuKind, { card: string; offset: number; row: string }> = {
  actions: { card: 'w-48', offset: POPUP_OFFSET, row: 'popup-item-hover cursor-pointer' },
  account: { card: 'w-64 leading-normal', offset: 8, row: 'popup-item cursor-pointer' },
}

/** A kind's card, scrolling where the window leaves it too little room: a Menu's, or a ContextMenu's (an action menu's). */
export const menuCard = (kind: MenuKind) =>
  `${POPUP_CARD} max-h-(--available-height) overflow-y-auto ${KINDS[kind].card}`

/** Opens `children` (MenuItem, MenuLink, MenuHeader, MenuSeparator) from `trigger`, lined up with its start unless told otherwise. */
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
        <BaseMenu.Positioner side={side} align={align} sideOffset={KINDS[kind].offset} className={POPUP_LAYER}>
          <BaseMenu.Popup {...popup} className={menuCard(kind)}>
            <KIND value={kind}>{children}</KIND>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  )
}

/** A row of a Menu, an action's or a page's, drawn as its kind's. */
const useItemRow = () => `flex items-center gap-2 p-2 ${KINDS[use(KIND)].row}`

/** What a row shows: 12px type and its 16px icon in the same ink, before it in an action menu, at the row's end in the account menu. */
function ItemContent({ icon, children }: { icon?: React.ReactNode | undefined; children: React.ReactNode }) {
  const glyph = icon && <span className="flex shrink-0 *:size-4">{icon}</span>
  const end = use(KIND) === 'account'
  return (
    <>
      {!end && glyph}
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
      {end && glyph}
    </>
  )
}

/**
 * One action in a Menu, in ink. A destructive one (`variant="danger"`) is drawn as any other, as
 * Laper's Delete renders: its words say what it does.
 */
export function MenuItem(props: MenuItemProps) {
  const { icon, variant: _, children, ...rest } = props
  const row = useItemRow()
  return (
    <BaseMenu.Item {...rest} className={`${row} text-ink`}>
      <ItemContent icon={icon}>{children}</ItemContent>
    </BaseMenu.Item>
  )
}

/** A page in a Menu, drawn as an action is: an `<a>`, or the router's link through `render`, which closes the menu as it is followed. */
export function MenuLink(props: MenuLinkProps) {
  const { icon, children, ...rest } = props
  const row = useItemRow()
  return (
    <BaseMenu.LinkItem closeOnClick {...rest} className={`${row} text-ink`}>
      <ItemContent icon={icon}>{children}</ItemContent>
    </BaseMenu.LinkItem>
  )
}

/**
 * Who the menu belongs to, at the head of the account menu, as Laper's: their 40px avatar and their
 * name in semibold, whole over as many lines as it takes, on a row as wide as the actions under
 * it. It is not an action.
 */
export function MenuHeader(props: { name: string; avatar: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 p-2">
      <Avatar size="lg" name={props.name}>
        {props.avatar}
      </Avatar>
      <span className="min-w-0 flex-1 text-caption font-semibold text-ink wrap-anywhere">{props.name}</span>
    </div>
  )
}

/** A line between groups of actions in a Menu: Laper's, the full border colour. */
export function MenuSeparator(props: MenuSeparatorProps) {
  return <BaseMenu.Separator {...props} className="my-1 h-px bg-line" />
}

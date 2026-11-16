import { Menu as BaseMenu } from '@base-ui/react/menu'
import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { createContext, use } from 'react'

import { Avatar } from './avatar'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'

// A list of actions opened from a trigger, as Laper's menus are, in its two kinds: the action
// menus (DropdownMenu, yu / vu: the card "…" menus, the editor's project menu), as wide as their
// actions, each icon before its action, rows on the 12px type's own line; and the account menu
// (its user menu), 256px wide and 8px off its card, under a header naming who is signed in,
// each icon at the row's end, rows on an 18px line (leading-normal), so 34px tall. Drawn by
// the popup recipe (recipes/popup.css). Unlike Laper's, Escape and a chosen action return
// focus to the trigger (D6), and the arrow keys move through the actions.

type MenuKind = 'actions' | 'account'

const KIND = createContext<MenuKind>('actions')

/** Each kind's card and its gap to the trigger. */
const KINDS: Record<MenuKind, { card: string; offset: number }> = {
  actions: { card: 'min-w-32', offset: POPUP_OFFSET },
  account: { card: 'w-64 leading-normal', offset: 8 },
}

/** Opens `children` (MenuItem, MenuLink, MenuSeparator) from `trigger`, a ui/ button-like element, lined up with its start. */
export function Menu(props: {
  trigger: React.ReactElement
  side?: 'top' | 'bottom'
  /** Which of Laper's menus it is drawn as: an action menu (the default) or the account menu. */
  kind?: MenuKind
  children: React.ReactNode
}) {
  const kind = props.kind ?? 'actions'
  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger render={props.trigger} />
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side={props.side ?? 'bottom'}
          align="start"
          sideOffset={KINDS[kind].offset}
          className={POPUP_LAYER}
        >
          <BaseMenu.Popup className={`${POPUP_CARD} max-h-(--available-height) overflow-y-auto ${KINDS[kind].card}`}>
            <KIND value={kind}>{props.children}</KIND>
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  )
}

/** A row of a Menu, an action's or a page's. */
const ITEM_ROW = 'popup-item flex items-center gap-2 p-2'

/** What a row shows: 12px type and its 16px icon in the same ink, before it in an action menu, at the row's end in the account menu. */
function ItemContent({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  const glyph = icon && <span className="flex shrink-0 *:size-4">{icon}</span>
  const end = use(KIND) === 'account'
  return (
    <>
      {!end && glyph}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {end && glyph}
    </>
  )
}

/** One action in a Menu. A destructive one (danger) is red, icon and all, as Laper's delete is. */
export function MenuItem(props: {
  onClick?: () => void
  icon?: React.ReactNode
  danger?: boolean
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <BaseMenu.Item
      onClick={props.onClick}
      disabled={props.disabled}
      className={`${ITEM_ROW} ${props.danger ? 'text-danger-fg' : 'text-ink'}`}
    >
      <ItemContent icon={props.icon}>{props.children}</ItemContent>
    </BaseMenu.Item>
  )
}

/** A page in a Menu, drawn as an action is: a link to it, which closes the menu as it is followed. */
export function MenuLink(props: { to: LinkProps['to'] & string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <BaseMenu.LinkItem closeOnClick render={<Link to={props.to} />} className={`${ITEM_ROW} text-ink`}>
      <ItemContent icon={props.icon}>{props.children}</ItemContent>
    </BaseMenu.LinkItem>
  )
}

/**
 * Who the menu belongs to, at the head of the account menu, as Laper's: their 40px avatar and their
 * name in semibold, on a row as wide as the actions under it. It is not an action.
 */
export function MenuHeader(props: { name: string; avatar: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 p-2">
      <Avatar size="lg">{props.avatar}</Avatar>
      <span className="min-w-0 flex-1 truncate text-caption font-semibold text-ink">{props.name}</span>
    </div>
  )
}

/** A line between groups of actions in a Menu: Laper's, the full border colour. */
export function MenuSeparator() {
  return <BaseMenu.Separator className="my-1 h-px bg-line" />
}

import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { createContext, use } from 'react'

import { currentPageProps } from '../contract/current'
import { keyName, keyOf, keyShortcuts, useAppleKeyboard } from '../contract/kbd'
import { useLabels } from '../contract/labels'
import type {
  AppShellProps,
  NavButtonProps,
  NavLinkProps,
  SidebarAccountProps,
  SidebarProps,
  SidebarSearchProps,
} from '../contract/shell'
import { SEARCH_KEYS, useSkipLink } from '../contract/shell'
import {
  SIDEBAR_PLACE,
  setSidebarCollapsed,
  useSidebarCollapsed,
  useSidebarMenuChange,
  useSidebarPanel,
  useSidebarPlace,
  useSidebarPress,
} from '../contract/sidebar'
import { Avatar } from './avatar'
import { ButtonLink } from './button'
import { ChevronBigDownIcon, CloseIcon, Icon, MenuIcon, SearchIcon, SidebarIcon } from './icons'
import { Menu, MenuHeader } from './menu'
import { Truncate, TruncateTrigger } from './truncate'

// The frame of an app, Laper's: the page in its panel beside the sidebar. The sidebar, on a
// wide window, is the column down the canvas's left, folding to its icons; on a narrow one,
// Laper's phone bar over the page, whose button opens the same rows in its full-screen menu.
// Each row is drawn as the place it is in draws its rows (SIDEBAR_PLACE), and in the menu, as
// the set it is in: the places large, the rows at the foot a step smaller.

/**
 * The frame, as Laper's app layout (HK): on a wide window the sidebar on the canvas and beside
 * it the page's panel, 8px in from the window's top, right and foot; on a narrow one, the bar
 * over the page, which then fills the rest. The page is the document's `main`. It is as tall as
 * the window unless its caller gives it a height.
 *
 * Laper has no link past its sidebar. Ours is the first thing Tab reaches: a small secondary
 * Button over the logo's corner, ringed as every control is (D3), shown only while it has the
 * focus.
 */
export function AppShell(props: AppShellProps) {
  const labels = useLabels()
  const skip = useSkipLink()
  return (
    <div className={`relative flex flex-col overflow-hidden bg-canvas md:flex-row own:h-dvh ${props.className ?? ''}`}>
      <div className="absolute top-2 left-2 z-(--layer-sticky) not-focus-within:sr-only">
        <ButtonLink {...skip.link} size="sm">
          {labels.skipToContent}
        </ButtonLink>
      </div>
      {props.sidebar}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col md:py-2 md:pr-2">
        <main {...skip.main} className="flex min-h-0 flex-1 flex-col overflow-hidden outline-none">
          {props.children}
        </main>
      </div>
    </div>
  )
}

/** Which of the sidebar's sets a row is in: the places, or the rows kept apart at its foot. */
const ROW_SET = createContext<'places' | 'foot'>('places')

/**
 * The sidebar, Laper's (DK). On a wide window, 240 wide on the canvas, folding to 72 over
 * 300ms (its framer width tween), with the logo row, the app's search where it has one, the
 * places, and at its foot the rows kept apart from them, drawn as the places are where Laper
 * has its promotion cards (D65), and the account card. Folded, only icons show. On a narrow
 * window, the bar and the menu it opens instead (NarrowBar).
 */
export function Sidebar(props: SidebarProps) {
  const labels = useLabels()
  const collapsed = useSidebarCollapsed()
  return (
    <>
      <NarrowBar {...props} />
      <nav
        aria-label={labels.navigation}
        className="flex w-60 shrink-0 flex-col overflow-hidden transition-[width] duration-(--duration-move) ease-standard max-md:hidden collapsed:w-18"
      >
        {/* Laper's LogoSection: h-14 pl-5.5 pr-3, the button on the row's end; folded, the button alone in the middle. */}
        <div className="relative flex h-14 shrink-0 items-center pr-3 pl-5.5 collapsed:justify-center collapsed:px-0">
          <span className="transition-opacity duration-(--duration-quick) collapsed:pointer-events-none collapsed:absolute collapsed:opacity-0">
            {props.logo}
          </span>
          <button
            type="button"
            aria-label={collapsed ? labels.expandSidebar : labels.collapseSidebar}
            aria-expanded={!collapsed}
            onClick={() => setSidebarCollapsed(!collapsed)}
            className="-mr-2 ml-auto flex shrink-0 cursor-pointer items-center justify-center rounded-lg p-2 text-ink-2 transition-colors duration-(--duration-quick) hover:bg-hover collapsed:m-0 collapsed:size-10 collapsed:p-0"
          >
            <SidebarIcon className="size-4 collapsed:size-4.5" />
          </button>
        </div>
        {props.search && <div className="px-2 pt-1 pb-2">{props.search}</div>}
        <div className="mt-1 flex flex-col gap-0.5 px-2">{props.children}</div>
        <div className="mt-auto flex flex-col gap-3 pb-2">
          {props.foot && (
            <ROW_SET value="foot">
              <div className="flex flex-col gap-0.5 px-2">{props.foot}</div>
            </ROW_SET>
          )}
          {props.account && <div className="flex flex-col gap-3 px-4 collapsed:items-center">{props.account}</div>}
        </div>
      </nav>
    </>
  )
}

/**
 * A narrow window's bar, as Laper's phone header: 56px tall (in pixels, as Laper sets it, so
 * a phone's smaller root leaves it be), the logo and the menu's button, on the page's own
 * surface, which on a phone has no panel drawn on it. The button opens Laper's menu: a panel
 * over the whole screen, slid in from the right over a blurred veil, holding the search, the
 * places and, under a faint line, the foot's rows and the account. The panel draws the bar
 * again on top, its button turned to a close, where Laper's menu covers its own (D7).
 */
function NarrowBar(props: SidebarProps) {
  const labels = useLabels()
  const { root, popup, place } = useSidebarPanel(NARROW)
  return (
    <div className={`${BAR} md:hidden`}>
      {props.logo}
      <BaseDialog.Root {...root}>
        <BaseDialog.Trigger aria-label={labels.menu} className={BAR_BUTTON}>
          <MenuIcon className="size-6" />
        </BaseDialog.Trigger>
        <BaseDialog.Portal>
          <BaseDialog.Backdrop className="fixed inset-0 z-(--layer-overlay) bg-nav-scrim backdrop-blur-sm transition-opacity duration-(--duration-drawer) ease-appear data-ending-style:opacity-0 data-starting-style:opacity-0" />
          <BaseDialog.Popup
            {...popup}
            aria-label={labels.navigation}
            className="fixed inset-0 z-(--layer-modal) flex flex-col bg-page text-body text-ink outline-none transition-transform duration-(--duration-drawer) ease-drawer data-ending-style:translate-x-full data-starting-style:translate-x-full"
          >
            <div className={BAR}>
              {props.logo}
              <BaseDialog.Close aria-label={labels.close} className={BAR_BUTTON}>
                <CloseIcon className="size-5" />
              </BaseDialog.Close>
            </div>
            <SIDEBAR_PLACE value={place}>
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                {/* Laper's menu pages: px-3 py-2, a row 4px from the next. */}
                <div className="flex flex-col gap-1 px-3 py-2">
                  {props.search && <div className="pb-2">{props.search}</div>}
                  {props.children}
                </div>
                {(props.foot || props.account) && (
                  // Laper's menu foot, under a faint line (its border/40), over the phone's home indicator.
                  <div className="mt-auto flex flex-col gap-1 border-t border-line-ghost px-3 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                    {props.foot && <ROW_SET value="foot">{props.foot}</ROW_SET>}
                    {/* The account under a faint line of its own, where rows stand above it. */}
                    {props.account && (
                      <div className={props.foot ? 'mt-3 border-t border-line-ghost pt-3' : ''}>{props.account}</div>
                    )}
                  </div>
                )}
              </div>
            </SIDEBAR_PLACE>
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    </div>
  )
}

/** The windows the bar is drawn on, below the stylesheet's `md` (`md:hidden`). */
const NARROW = '(width < 48rem)'

/** The bar, on the page's surface under a faint line. */
const BAR = 'flex h-[56px] shrink-0 items-center gap-3 border-b border-line-soft bg-page px-4'
/** The bar's button, 44px across so a thumb finds it, its glyph on the bar's edge; as Laper's, nothing lights under the pointer. */
const BAR_BUTTON = '-mr-2 ml-auto flex size-11 cursor-default items-center justify-center rounded-xs text-ink'

/** How a row is drawn, by where it is and which set it is in. */
function useRowLook() {
  const { place } = useSidebarPlace()
  const set = use(ROW_SET)
  if (place === 'column') return COLUMN_ROW
  return set === 'places' ? PANEL_PLACE : PANEL_FOOT
}

interface RowLook {
  row: string
  label: string
  glyph: (icon: React.ReactNode) => React.ReactNode
}

/**
 * A row of the column, Laper's NavButton (m3): 40 tall, the 18px icon in a 24px slot close to
 * its word (14/20). Where one is, it is filled in Laper's accent, its icon in ink rather than
 * grey, and its word medium, as Laper's menu sets the page one is on. Under the pointer it is
 * lit (nav-hover), never as the page one is on is filled, and its icon gives way to a chevron
 * (D126); the arrow is kept over the page one is on, which the pointer does not light.
 * Folded, the icon alone, the word gone.
 */
const COLUMN_ROW: RowLook = {
  row: 'nav-item group/nav relative flex h-10 w-full shrink-0 cursor-default items-center gap-2 text-left overflow-hidden rounded-xl pr-3 pl-2 text-title text-ink transition-all duration-(--duration-move) ease-out not-aria-[current=page]:hover:bg-nav-hover aria-[current=page]:bg-selected collapsed:mx-auto collapsed:w-10 collapsed:justify-center collapsed:gap-0 collapsed:p-0',
  label: 'min-w-0 flex-1 leading-5 select-none group-aria-[current=page]/nav:font-medium collapsed:hidden',
  glyph: (icon) => <NavGlyph icon={icon} />,
}

/**
 * A row of Laper's menu (RK, xC): one a thumb can take, its icon grey until it is the page one is
 * on. That one is filled in the accent, as the column fills it, its word medium and its icon in
 * ink. Under the pointer a row is lit in Laper's muted grey, a step off the menu's page colour
 * and well short of the accent, never as the page one is on is filled (D126).
 */
const PANEL_ROW =
  'group/row flex w-full cursor-default items-center gap-3 rounded-lg px-4 text-left text-ink transition-colors duration-(--duration-fast) ease-standard not-aria-[current=page]:hover:bg-tray aria-[current=page]:bg-selected aria-[current=page]:font-medium'
const PANEL_GLYPH = 'flex shrink-0 text-ink-2 group-aria-[current=page]/row:text-ink'

/** A place in the menu (RK): large, 14px with its icon at 22px. */
const PANEL_PLACE: RowLook = {
  row: `${PANEL_ROW} py-4 text-title`,
  label: 'min-w-0',
  glyph: (icon) => <span className={`${PANEL_GLYPH} *:size-[22px]`}>{icon}</span>,
}

/** A row at the menu's foot (xC): quieter, a step smaller than the places, 13px with its icon at 20px. */
const PANEL_FOOT: RowLook = {
  row: `${PANEL_ROW} py-3 text-body`,
  label: 'min-w-0',
  glyph: (icon) => <span className={`${PANEL_GLYPH} *:size-[20px]`}>{icon}</span>,
}

/** A column row's 18px icon in its 24px slot, giving way to a chevron under the pointer; grey but where one is. */
function NavGlyph({ icon }: { icon: React.ReactNode }) {
  return (
    <span className="relative size-6 shrink-0 text-ink-2 group-aria-[current=page]/nav:text-ink">
      <span className="nav-icon absolute inset-0 flex items-center justify-center *:size-4.5">{icon}</span>
      {/* The chevron, its path a length of 1, so that it draws itself out from its middle (nav-chevron). */}
      <Icon className="nav-chevron absolute inset-0 m-auto size-5.5">
        <path pathLength={1} d="M9 18a30.6 30.6 0 0 0 5.817-5.49.8.8 0 0 0 0-1.02A30.6 30.6 0 0 0 9 6" />
      </Icon>
    </span>
  )
}

/**
 * A place in the sidebar, drawn as the rows where it is (a column row, or a menu row), named
 * by its word still where the column is folded to its icons. A word too long for the row is
 * cut, and shown whole from the row. Pressed in the menu, it closes it.
 */
export function NavLink(props: NavLinkProps) {
  const { icon, children, current = false, render, onClick, ...rest } = props
  const look = useRowLook()
  const closing = useSidebarPress(onClick)
  const place = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: look.row,
        'aria-label': children,
        children: (
          <>
            {look.glyph(icon)}
            <span className={look.label}>
              <Truncate>{children}</Truncate>
            </span>
          </>
        ),
      },
      currentPageProps(current),
      rest,
      { onClick: closing },
    ),
  })
  return <TruncateTrigger>{place}</TruncateTrigger>
}

/**
 * A sidebar row that acts rather than goes somewhere (a new draft, signing out, a form's
 * submit), as Laper's New: a NavLink's row, never current. Pressed in the menu, it closes it.
 */
export function NavButton(props: NavButtonProps) {
  const { icon, children, onClick, ...rest } = props
  const look = useRowLook()
  const closing = useSidebarPress(onClick)
  return (
    <TruncateTrigger>
      <button type="button" aria-label={children} {...rest} onClick={closing} className={look.row}>
        {look.glyph(icon)}
        <span className={look.label}>
          <Truncate>{children}</Truncate>
        </span>
      </button>
    </TruncateTrigger>
  )
}

/**
 * The way into the app's search, as Laper's docs search button: a pill (36px here, a sidebar
 * row's height less its gap) with the magnifying glass, what it searches for in grey, and at its
 * end the keys on one small flat cap ("⌘K"), left out on a narrow screen. Laper fills it in its
 * muted grey on the page's colour, as it stands in the menu's panel. The column's canvas is
 * that grey itself in the dark scheme, and a step from it in the light one, so there the pill
 * takes the page's colour, the ground it stands on in Laper, and shows against the canvas in
 * both (D130). Folded into the column's 40px, the glass alone, unfilled as the column's other
 * icons are. Pressed in the menu, it closes it before the search opens.
 */
export function SidebarSearch(props: SidebarSearchProps) {
  const { label, onClick, ...rest } = props
  const { place } = useSidebarPlace()
  const closing = useSidebarPress(onClick)
  const apple = useAppleKeyboard()
  const folds = place === 'column'
  return (
    <TruncateTrigger>
      <button
        type="button"
        aria-label={label}
        aria-keyshortcuts={keyShortcuts(SEARCH_KEYS)}
        {...rest}
        onClick={closing}
        className={`flex h-9 w-full shrink-0 cursor-default items-center gap-2 rounded-lg px-3 text-left text-caption text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:bg-selected-soft ${folds ? 'bg-page collapsed:mx-auto collapsed:size-10 collapsed:justify-center collapsed:bg-transparent collapsed:p-0' : 'bg-tray'}`}
      >
        <SearchIcon className="size-4 shrink-0" />
        <span className={`min-w-0 flex-1 ${folds ? 'collapsed:hidden' : ''}`}>
          <Truncate>{label}</Truncate>
        </span>
        <kbd
          className={`shrink-0 rounded-sm border border-line bg-page px-1.5 py-0.5 font-sans text-micro max-sm:hidden ${folds ? 'collapsed:hidden' : ''}`}
        >
          {SEARCH_KEYS.map((key) => (keyOf(key) === 'mod' ? (apple ? '⌘' : 'Ctrl ') : keyName(key, apple))).join('')}
        </kbd>
      </button>
    </TruncateTrigger>
  )
}

/**
 * Who is signed in, opening their menu: Laper's user menu (the account kind), 8px above, headed
 * by their avatar and name. A name or a line on the account too long for the trigger is cut,
 * and shown whole from it. In the column it opens from the account card at the foot; in the
 * menu, from the account's row under its faint line, and a choice in it closes the menu too.
 */
export function SidebarAccount(props: SidebarAccountProps) {
  const { place } = useSidebarPlace()
  const onOpenChange = useSidebarMenuChange()
  const Trigger = place === 'column' ? AccountCard : AccountRow
  return (
    <Menu
      kind="account"
      side="top"
      trigger={
        <TruncateTrigger>
          <Trigger name={props.name} avatar={props.avatar} detail={props.detail} />
        </TruncateTrigger>
      }
      onOpenChange={onOpenChange}
    >
      <MenuHeader name={props.name} avatar={props.avatar} />
      {props.children}
    </Menu>
  )
}

/** What the account's trigger is given: who it is, and what the menu hands its trigger. */
type AccountTriggerProps = Omit<React.ComponentProps<'button'>, 'className' | 'children'> &
  Pick<SidebarAccountProps, 'name' | 'avatar' | 'detail'>

/**
 * The account card at the column's foot, Laper's user card (VH): a card on the page's surface
 * (rounded-2xl, edged, lit along its top) with a 36px avatar, the name (12/20 medium) over a
 * quiet line on the account where there is one (`detail`, 12/16 medium grey), and a chevron
 * that dips under the pointer. Folded, the avatar alone at 40.
 */
function AccountCard(props: AccountTriggerProps) {
  const { name, avatar, detail, ...rest } = props
  return (
    <button
      type="button"
      {...rest}
      className="group/account flex w-full cursor-default items-center gap-2 rounded-2xl border border-line bg-page px-2.5 py-2 text-left text-ink shadow-rim collapsed:size-10 collapsed:justify-center collapsed:rounded-full collapsed:border-0 collapsed:bg-transparent collapsed:p-0 collapsed:shadow-none"
    >
      <Avatar size="md" name={name} className="collapsed:size-10 collapsed:text-heading">
        {avatar}
      </Avatar>
      <span className="min-w-0 flex-1 text-caption font-medium collapsed:hidden">
        <span className="block leading-5">
          <Truncate>{name}</Truncate>
        </span>
        {detail && (
          <span className="block leading-4 text-ink-2">
            <Truncate>{detail}</Truncate>
          </span>
        )}
      </span>
      <ChevronBigDownIcon className="size-3.5 transition-transform duration-(--duration-quick) group-hover/account:translate-y-0.5 collapsed:hidden" />
    </button>
  )
}

/**
 * The account's row at the foot of the menu, as Laper's: their 40px avatar and name (12px
 * medium) over a quiet line on the account where there is one (`detail`, grey, at 12px where
 * Laper's is 10px: D10), and at the end, in the 44px slot where Laper has its sign-out button,
 * the account card's chevron. The whole row opens the account's menu, lit under the pointer as
 * the rows are.
 */
function AccountRow(props: AccountTriggerProps) {
  const { name, avatar, detail, ...rest } = props
  return (
    <button
      type="button"
      {...rest}
      className="flex w-full cursor-default items-center gap-3 rounded-lg px-1 text-left text-ink transition-colors duration-(--duration-fast) ease-standard hover:bg-tray-soft"
    >
      <Avatar size="lg" name={name}>
        {avatar}
      </Avatar>
      <span className="min-w-0 flex-1 text-caption">
        <span className="block font-medium">
          <Truncate>{name}</Truncate>
        </span>
        {detail && (
          <span className="block text-ink-2">
            <Truncate>{detail}</Truncate>
          </span>
        )}
      </span>
      <span className="flex size-11 shrink-0 items-center justify-center">
        <ChevronBigDownIcon className="size-3.5" />
      </span>
    </button>
  )
}

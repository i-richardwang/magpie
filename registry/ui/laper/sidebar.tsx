import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { useSyncExternalStore } from 'react'

import { useLabels } from '../contract/labels'
import { Avatar } from './avatar'

const SIDEBAR_KEY = 'ui.sidebar'

/** Runs before the page paints, so a folded sidebar never opens and folds again (D14). */
export const SIDEBAR_SCRIPT = `try{if(localStorage.getItem('${SIDEBAR_KEY}')==='collapsed')document.documentElement.dataset.sidebar='collapsed'}catch(e){}`

function subscribeSidebar(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-sidebar'] })
  return () => observer.disconnect()
}
const sidebarCollapsed = () => document.documentElement.dataset.sidebar === 'collapsed'

function setSidebarCollapsed(collapsed: boolean) {
  const root = document.documentElement
  if (collapsed) root.dataset.sidebar = 'collapsed'
  else delete root.dataset.sidebar
  try {
    if (collapsed) localStorage.setItem(SIDEBAR_KEY, 'collapsed')
    else localStorage.removeItem(SIDEBAR_KEY)
  } catch {
    // Storage refused: it folds for this visit only.
  }
}

/**
 * The sidebar, Laper's: 240 wide on the canvas, folding to 72 over 300ms (its framer width
 * tween), with the logo row, the app's search where it has one (a SearchButton), the pages,
 * and at its foot the rows kept apart from them (`actions`: NavLinks and NavButtons, drawn as
 * the pages are, where Laper has its promotion cards, D65) and the account (`foot`: an
 * AccountCard). Folded, only icons show. Desktop only.
 */
export function Sidebar(props: {
  logo: React.ReactNode
  search?: React.ReactNode | undefined
  actions?: React.ReactNode | undefined
  foot?: React.ReactNode | undefined
  children: React.ReactNode
}) {
  const labels = useLabels()
  const collapsed = useSyncExternalStore(subscribeSidebar, sidebarCollapsed, () => false)
  return (
    <aside className="flex w-60 shrink-0 flex-col overflow-hidden transition-[width] duration-(--duration-nav) ease-standard max-md:hidden collapsed:w-18">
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
          <SidebarGlyph className="size-4 collapsed:size-4.5" />
        </button>
      </div>
      {props.search && <div className="px-2 pt-1 pb-2">{props.search}</div>}
      <nav className="mt-1 flex flex-col gap-0.5 px-2">{props.children}</nav>
      <div className="mt-auto flex flex-col gap-3 pb-2">
        {props.actions && <div className="flex flex-col gap-0.5 px-2">{props.actions}</div>}
        {props.foot && <div className="flex flex-col gap-3 px-4 collapsed:items-center">{props.foot}</div>}
      </div>
    </aside>
  )
}

/** A row of the sidebar, Laper's NavButton: 40 tall, lit a little under the pointer and fully where one is, the arrow kept over it. */
const NAV_ITEM =
  'nav-item group/nav relative flex h-10 w-full shrink-0 cursor-default items-center gap-2 text-left overflow-hidden rounded-xl pr-3 pl-2 text-title text-ink transition-all duration-(--duration-nav) ease-out not-data-[status=active]:hover:bg-selected-soft data-[status=active]:bg-selected collapsed:mx-auto collapsed:w-10 collapsed:justify-center collapsed:gap-0 collapsed:p-0'
/** Its word (14/20), cut short where the sidebar ends, gone when it is folded. */
const NAV_LABEL = 'min-w-0 flex-1 truncate leading-5 select-none collapsed:hidden'

/** A row's 18px icon in its 24px slot, giving way to a chevron under the pointer; grey but where one is. */
function NavGlyph({ icon }: { icon: React.ReactNode }) {
  return (
    <span className="relative size-6 shrink-0 text-ink-2 group-data-[status=active]/nav:text-ink">
      <span className="nav-icon absolute inset-0 flex items-center justify-center *:size-4.5">{icon}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="nav-chevron absolute inset-0 m-auto size-5.5">
        <path
          pathLength={1}
          d="M9 18a30.6 30.6 0 0 0 5.817-5.49.8.8 0 0 0 0-1.02A30.6 30.6 0 0 0 9 6"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/**
 * A page in the sidebar, Laper's NavButton: 40 tall, the 18px icon in a 24px slot close to its
 * word (14/20), lit a little under the pointer and fully where one is, the arrow kept over
 * it. Under the pointer the icon gives way to a chevron. The icon is grey but where one is.
 * `search` is what the page opens with (the filters last used there); it is the page one is on
 * whatever its search.
 */
export function NavLink(
  props: Pick<LinkProps, 'search'> & {
    to: LinkProps['to'] & string
    exact?: boolean | undefined
    icon: React.ReactNode
    children: React.ReactNode
  },
) {
  const { exact = false, icon, children, ...link } = props
  const label = typeof children === 'string' ? children : undefined
  return (
    <Link {...link} activeOptions={{ exact, includeSearch: false }} aria-label={label} className={NAV_ITEM}>
      <NavGlyph icon={icon} />
      <span className={NAV_LABEL}>{children}</span>
    </Link>
  )
}

/**
 * A sidebar row that acts rather than goes somewhere (a new draft, signing out, a form's
 * submit), as Laper's New: a NavLink's row, never current.
 */
export function NavButton(
  props: Omit<React.ComponentProps<'button'>, 'className' | 'children'> & { icon: React.ReactNode; children: string },
) {
  const { icon, children, ...rest } = props
  return (
    <button type="button" aria-label={children} {...rest} className={NAV_ITEM}>
      <NavGlyph icon={icon} />
      <span className={NAV_LABEL}>{children}</span>
    </button>
  )
}

/**
 * The account card at the sidebar's foot, Laper's user card: a card on the page's surface
 * (rounded-2xl, edged, lit along its top) with a 36px avatar, the name (12/20 medium) over a
 * quiet line on the account where there is one (`detail`, 12/16 medium grey), and a chevron
 * that dips under the pointer. Folded, the avatar alone at 40. It is the trigger of a Menu, so
 * it takes the props the menu gives it.
 */
export function AccountCard(
  props: Omit<React.ComponentProps<'button'>, 'className' | 'children'> & {
    name: string
    avatar: React.ReactNode
    detail?: string | undefined
  },
) {
  const { name, avatar, detail, ...rest } = props
  return (
    <button
      type="button"
      {...rest}
      className="group/account flex w-full cursor-default items-center gap-2 rounded-2xl border border-line bg-page px-2.5 py-2 text-left text-ink shadow-rim collapsed:size-10 collapsed:justify-center collapsed:rounded-full collapsed:border-0 collapsed:bg-transparent collapsed:p-0 collapsed:shadow-none"
    >
      <Avatar size="md" name={name}>
        {avatar}
      </Avatar>
      <span className="min-w-0 flex-1 collapsed:hidden">
        <span className="block truncate text-caption leading-5 font-medium">{name}</span>
        {detail && <span className="block truncate text-caption leading-4 font-medium text-ink-2">{detail}</span>}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5 shrink-0 transition-transform duration-(--duration-quick) group-hover/account:translate-y-0.5 collapsed:hidden"
      >
        <path d="M6 9a30.6 30.6 0 0 0 5.49 5.817c.3.244.72.244 1.02 0A30.6 30.6 0 0 0 18 9" />
      </svg>
    </button>
  )
}

/** Laper's sidebar-default glyph (cw): a panel with its left column, on the sidebar's toggle. */
function SidebarGlyph({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 20.989C9.577 21 10.236 21 11 21h2c2.8 0 4.2 0 5.27-.545a5 5 0 0 0 2.185-2.185C21 17.2 21 15.8 21 13v-2c0-2.8 0-4.2-.545-5.27a5 5 0 0 0-2.185-2.185C17.2 3 15.8 3 13 3h-2c-.764 0-1.423 0-2 .011M9 20.99c-1.54-.03-2.492-.138-3.27-.534a5 5 0 0 1-2.185-2.185C3 17.2 3 15.8 3 13v-2c0-2.8 0-4.2.545-5.27A5 5 0 0 1 5.73 3.545c.778-.396 1.73-.504 3.27-.534M9 20.99V3.011" />
    </svg>
  )
}

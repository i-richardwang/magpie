import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'

import { useLabels } from '../contract/labels'
import { Avatar } from './avatar'
import { SignOutIcon } from './icons'

// A narrow screen's menu, as Laper's: the bar its page sits under, the drawer the bar's button
// opens, and what the drawer holds, which is what the sidebar holds on a wide screen.

/**
 * The bar a narrow screen's page sits under, as Laper's is: the logo and the menu's button,
 * on the page's own surface, which on a phone has no panel drawn on it. The drawer draws it
 * again on top, its button turned to a close (D7).
 */
export function MobileBar(props: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={`flex h-14 shrink-0 items-center gap-3 border-b border-line-soft bg-page px-4 ${props.className ?? ''}`}
    >
      {props.children}
    </div>
  )
}

/** The bar's button, 44px across so a thumb finds it, its glyph on the bar's edge; as Laper's, nothing lights under the pointer. */
export function BarButton(props: Omit<React.ComponentProps<'button'>, 'className'>) {
  return (
    <button
      type="button"
      {...props}
      className="-mr-2 ml-auto flex size-11 items-center justify-center rounded-xs text-ink"
    />
  )
}

/**
 * A panel over the whole screen, slid in from the right over a blurred veil: where a narrow
 * screen keeps what the sidebar holds on a wide one, as Laper's menu does. Its content
 * draws its own top bar, with a DrawerClose where the button that opened it was (D7).
 */
export function Drawer(props: {
  'aria-label': string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <BaseDialog.Root open={props.open} onOpenChange={props.onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-(--layer-overlay) bg-drawer-scrim backdrop-blur-sm transition-opacity duration-(--duration-drawer) ease-appear data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Popup
          aria-label={props['aria-label']}
          className="fixed inset-0 z-(--layer-modal) flex flex-col bg-page text-body text-ink outline-none transition-transform duration-(--duration-drawer) ease-drawer data-ending-style:translate-x-full data-starting-style:translate-x-full"
        >
          {props.children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

export const DrawerClose = BaseDialog.Close

/** The drawer's pages, under the app's search where it has one (a SearchButton), as the sidebar's. */
export function DrawerNav(props: { search?: React.ReactNode; children: React.ReactNode }) {
  return (
    <nav className="flex flex-col gap-1 px-3 py-2">
      {props.search && <div className="pb-2">{props.search}</div>}
      {props.children}
    </nav>
  )
}

const DRAWER_ROW =
  'group flex w-full cursor-default items-center gap-3 rounded-lg px-4 text-left text-ink transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft'

/** A page in the drawer, as Laper's are: a row a thumb can take, large, its icon grey until it is the page one is on. */
export function DrawerLink(props: {
  to: LinkProps['to'] & string
  search?: LinkProps['search']
  exact?: boolean
  icon: React.ReactNode
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Link
      to={props.to}
      search={props.search}
      activeOptions={{ exact: props.exact ?? false, includeSearch: false }}
      onClick={props.onClick}
      className={`${DRAWER_ROW} py-3.75 text-body data-[status=active]:bg-tray data-[status=active]:font-medium`}
    >
      <span className="flex shrink-0 text-ink-2 group-data-[status=active]:text-ink *:size-5.5">{props.icon}</span>
      {props.children}
    </Link>
  )
}

/** A page the account's menu leads to, in a quieter row at the drawer's foot, a step smaller than the pages. */
export function DrawerFootLink(props: {
  to: LinkProps['to'] & string
  icon: React.ReactNode
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Link to={props.to} onClick={props.onClick} className={`${DRAWER_ROW} py-2.75 text-caption`}>
      <span className="flex shrink-0 text-ink-2 *:size-5">{props.icon}</span>
      {props.children}
    </Link>
  )
}

/** An action in a DrawerFootLink's row (signing out, a form's submit). */
export function DrawerAction(props: Omit<React.ComponentProps<'button'>, 'className'> & { icon: React.ReactNode }) {
  const { icon, children, ...rest } = props
  return (
    <button type="button" {...rest} className={`${DRAWER_ROW} py-2.75 text-caption`}>
      <span className="flex shrink-0 text-ink-2 *:size-5">{icon}</span>
      {children}
    </button>
  )
}

/**
 * Who is signed in, closing the drawer, as Laper's account row: under a faint line, their 40px
 * avatar and name, and at the end, given `onSignOut`, a bare 44px button that signs them out,
 * its 20px glyph grey, lit under the pointer as the rows are.
 */
export function DrawerAccount(props: { name: string; avatar: React.ReactNode; onSignOut?: () => void }) {
  const labels = useLabels()
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-line-ghost px-1 pt-3">
      <Avatar size="lg" name={props.name}>
        {props.avatar}
      </Avatar>
      <span className="min-w-0 flex-1 truncate text-caption font-medium text-ink">{props.name}</span>
      {props.onSignOut && (
        <button
          type="button"
          aria-label={labels.signOut}
          title={labels.signOut}
          onClick={props.onSignOut}
          className="flex size-11 shrink-0 cursor-default items-center justify-center rounded-lg text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft"
        >
          <SignOutIcon className="size-5" />
        </button>
      )}
    </div>
  )
}

/** The drawer's foot, over the phone's home indicator. */
export function DrawerFoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-auto flex flex-col border-t border-line-soft px-3 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
}

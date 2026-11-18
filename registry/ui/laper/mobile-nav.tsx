import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'

import { useLabels } from '../contract/labels'
import { Avatar } from './avatar'
import { SignOutIcon } from './icons'

// A narrow screen's menu, as Laper's: the bar its page sits under, the panel the bar's button
// opens, and what the panel holds, which is what the sidebar holds on a wide screen.

/**
 * The bar a narrow screen's page sits under, as Laper's is: 56px tall (in pixels, as Laper
 * sets it, so a phone's smaller root leaves it be), the logo and the menu's button, on the
 * page's own surface, which on a phone has no panel drawn on it. The panel draws it
 * again on top, its button turned to a close (D7).
 */
export function MobileBar(props: { className?: string | undefined; children: React.ReactNode }) {
  return (
    <div
      className={`flex h-[56px] shrink-0 items-center gap-3 border-b border-line-soft bg-page px-4 ${props.className ?? ''}`}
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
 * draws its own top bar, with a MobileNavClose where the button that opened it was (D7).
 */
export function MobileNav(props: {
  'aria-label': string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <BaseDialog.Root open={props.open} onOpenChange={props.onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-(--layer-overlay) bg-nav-scrim backdrop-blur-sm transition-opacity duration-(--duration-drawer) ease-appear data-ending-style:opacity-0 data-starting-style:opacity-0" />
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

export const MobileNavClose = BaseDialog.Close

/** The menu's pages, under the app's search where it has one (a SearchButton), as the sidebar's. */
export function MobileNavLinks(props: { search?: React.ReactNode | undefined; children: React.ReactNode }) {
  return (
    <nav className="flex flex-col gap-1 px-3 py-2">
      {props.search && <div className="pb-2">{props.search}</div>}
      {props.children}
    </nav>
  )
}

const ROW =
  'group flex w-full cursor-default items-center gap-3 rounded-lg px-4 text-left text-ink transition-colors duration-(--duration-fast) ease-standard hover:bg-tray-soft'

/** A page in the menu, as Laper's are: a row a thumb can take, large (14px, its icon 22px), the icon grey until it is the page one is on. */
export function MobileNavLink(
  props: Pick<LinkProps, 'search'> & {
    to: LinkProps['to'] & string
    exact?: boolean | undefined
    icon: React.ReactNode
    onClick?: (() => void) | undefined
    children: React.ReactNode
  },
) {
  const { exact = false, icon, children, ...link } = props
  return (
    <Link
      {...link}
      activeOptions={{ exact, includeSearch: false }}
      className={`${ROW} py-4 text-title data-[status=active]:bg-tray data-[status=active]:font-medium`}
    >
      <span className="flex shrink-0 text-ink-2 group-data-[status=active]:text-ink *:size-[22px]">{icon}</span>
      {children}
    </Link>
  )
}

/** A page the account's menu leads to, in a quieter row at the menu's foot, a step smaller than the pages (13px, its icon 20px). */
export function MobileNavFootLink(props: {
  to: LinkProps['to'] & string
  icon: React.ReactNode
  onClick?: (() => void) | undefined
  children: React.ReactNode
}) {
  return (
    <Link to={props.to} onClick={props.onClick} className={`${ROW} py-3 text-body`}>
      <span className="flex shrink-0 text-ink-2 *:size-[20px]">{props.icon}</span>
      {props.children}
    </Link>
  )
}

/** An action in a MobileNavFootLink's row (signing out, a form's submit). */
export function MobileNavAction(props: Omit<React.ComponentProps<'button'>, 'className'> & { icon: React.ReactNode }) {
  const { icon, children, ...rest } = props
  return (
    <button type="button" {...rest} className={`${ROW} py-3 text-body`}>
      <span className="flex shrink-0 text-ink-2 *:size-[20px]">{icon}</span>
      {children}
    </button>
  )
}

/**
 * Who is signed in, closing the menu, as Laper's account row: under a faint line, their 40px
 * avatar and name (12px medium) over a quiet line on the account where there is one
 * (`detail`, grey, at 12px where Laper's is 10px: D10), and at the end, given `onSignOut`, a
 * bare 44px button that signs them out, its 20px glyph grey, lit under the pointer as the
 * rows are.
 */
export function MobileNavAccount(props: {
  name: string
  avatar: React.ReactNode
  detail?: string | undefined
  onSignOut?: (() => void) | undefined
}) {
  const labels = useLabels()
  return (
    <div className="mt-3 flex items-center gap-3 border-t border-line-ghost px-1 pt-3">
      <Avatar size="lg" name={props.name}>
        {props.avatar}
      </Avatar>
      <span className="min-w-0 flex-1 text-caption">
        <span className="block truncate font-medium text-ink">{props.name}</span>
        {props.detail && <span className="block truncate text-ink-2">{props.detail}</span>}
      </span>
      {props.onSignOut && (
        <button
          type="button"
          aria-label={labels.signOut}
          title={labels.signOut}
          onClick={props.onSignOut}
          className="flex size-11 shrink-0 cursor-default items-center justify-center rounded-lg text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:bg-tray-soft"
        >
          <SignOutIcon className="size-[20px]" />
        </button>
      )}
    </div>
  )
}

/** The menu's foot, under a faint line (Laper's border/40), over the phone's home indicator. */
export function MobileNavFoot({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-auto flex flex-col gap-1 border-t border-line-ghost px-3 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      {children}
    </div>
  )
}

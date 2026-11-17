import { Tabs as BaseTabs } from '@base-ui/react/tabs'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'

// Views of one thing side by side, drawn as Laper's settings tabs are (Page's sub-pages): each
// tab as wide as its label, the selected one in brand text on a brand tint, which slides to
// the next one selected on Laper's spring, as a segmented control's thumb does.

export function Tabs(props: TabsProps) {
  const { className = '', ...rest } = props
  return <BaseTabs.Root {...rest} className={`flex flex-col ${className}`} />
}

/** The row of tabs, 4px apart, the tint laid under the selected one at the box Base UI gives it. */
export function TabsList(props: TabsListProps) {
  const { children, ...rest } = props
  return (
    <BaseTabs.List {...rest} className="relative flex gap-1">
      <BaseTabs.Indicator className="absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-lg bg-brand-tint transition-[left,top,width,height] duration-(--duration-spring) ease-spring" />
      {children}
    </BaseTabs.List>
  )
}

/** A tab as a sub-page is listed (px-3 py-2, 12/16.5, 150ms): lit under the pointer, brand and semibold while selected. */
const TAB =
  'relative flex shrink-0 cursor-default items-center rounded-lg px-3 py-2 text-caption leading-snug whitespace-nowrap text-ink-2 transition-colors duration-(--duration-fast) ease-standard not-data-active:not-data-disabled:hover:bg-hover data-active:font-semibold data-active:text-brand data-disabled:cursor-not-allowed data-disabled:opacity-50'

export function Tab(props: TabProps) {
  return <BaseTabs.Tab {...props} className={TAB} />
}

/** A tab that is a link: an `<a>`, or the router's link given as `render`. */
export function TabLink(props: TabLinkProps) {
  const { href, render, ...rest } = props
  return (
    <BaseTabs.Tab
      {...rest}
      nativeButton={false}
      render={render ?? ((anchor) => <a {...anchor} href={href} />)}
      className={TAB}
    />
  )
}

export function TabsPanel(props: TabsPanelProps) {
  return <BaseTabs.Panel {...props} />
}

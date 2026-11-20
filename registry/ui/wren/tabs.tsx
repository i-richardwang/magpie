import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { clsx } from 'clsx'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'

// Views of one thing side by side, drawn as a Segmented is (styles/wren/components/segmented.css,
// with what differs in tabs.css): the tabs on a faint track, the selected one in the brand
// colour on a raised thumb that slides to the next one selected.

/** The list: a Segmented's track at its default size, which a Page's sub-pages are listed on too. */
export const TABS_LIST = 'wren-segmented wren-segmented-md wren-tabs-list'

/** A tab: a Segmented's option, which a Page's sub-page is drawn as too. */
export const TAB = 'wren-segmented-option wren-tabs-tab'

export function Tabs(props: TabsProps) {
  const { className, ...rest } = props
  return <BaseTabs.Root {...rest} className={clsx('wren-tabs', className)} />
}

/**
 * The thumb is Base UI's indicator, placed by the variables it writes. It is placed on the
 * server already, so the first frame does not slide it in from the start.
 */
export function TabsList(props: TabsListProps) {
  const { children, ...rest } = props
  return (
    <BaseTabs.List {...rest} className={TABS_LIST}>
      <BaseTabs.Indicator renderBeforeHydration className="wren-segmented-thumb wren-tabs-indicator" />
      {children}
    </BaseTabs.List>
  )
}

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
  const { className, ...rest } = props
  return <BaseTabs.Panel {...rest} className={clsx('wren-tabs-panel', className)} />
}

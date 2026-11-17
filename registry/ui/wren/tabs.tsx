import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { clsx } from 'clsx'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'

// Views of one thing side by side, drawn by styles/wren/components/tabs.css: a row of tabs over
// a hairline, the selected one in the brand colour with a 2px bar under it that slides to the
// next one selected.

export function Tabs(props: TabsProps) {
  const { className, ...rest } = props
  return <BaseTabs.Root {...rest} className={clsx('wren-tabs', className)} />
}

/**
 * The bar is Base UI's indicator, placed by the variables it writes. It is placed on the
 * server already, so the first frame does not slide it in from the start.
 */
export function TabsList(props: TabsListProps) {
  const { children, ...rest } = props
  return (
    <BaseTabs.List {...rest} className="wren-tabs-list">
      <BaseTabs.Indicator renderBeforeHydration className="wren-tabs-indicator" />
      {children}
    </BaseTabs.List>
  )
}

export function Tab(props: TabProps) {
  return <BaseTabs.Tab {...props} className="wren-tabs-tab" />
}

/** A tab that is a link: an `<a>`, or the router's link given as `render`. */
export function TabLink(props: TabLinkProps) {
  const { href, render, ...rest } = props
  return (
    <BaseTabs.Tab
      {...rest}
      nativeButton={false}
      render={render ?? ((anchor) => <a {...anchor} href={href} />)}
      className="wren-tabs-tab"
    />
  )
}

export function TabsPanel(props: TabsPanelProps) {
  const { className, ...rest } = props
  return <BaseTabs.Panel {...rest} className={clsx('wren-tabs-panel', className)} />
}

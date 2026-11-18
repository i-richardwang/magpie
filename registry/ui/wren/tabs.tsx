import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { clsx } from 'clsx'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'

// Views of one thing side by side, drawn as a Segmented is (styles/wren/components/segmented.css,
// with what differs in tabs.css): the tabs on a faint track, the selected one in the brand
// colour on a raised thumb that slides to the next one selected.

/** The track, the thumb and an option of a Segmented, at its default size, which the tabs wear. */
const TRACK = 'wren-segmented wren-segmented-md'
const THUMB = 'wren-segmented-thumb'
const OPTION = 'wren-segmented-option'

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
    <BaseTabs.List {...rest} className={clsx(TRACK, 'wren-tabs-list')}>
      <BaseTabs.Indicator renderBeforeHydration className={clsx(THUMB, 'wren-tabs-indicator')} />
      {children}
    </BaseTabs.List>
  )
}

export function Tab(props: TabProps) {
  return <BaseTabs.Tab {...props} className={clsx(OPTION, 'wren-tabs-tab')} />
}

/** A tab that is a link: an `<a>`, or the router's link given as `render`. */
export function TabLink(props: TabLinkProps) {
  const { href, render, ...rest } = props
  return (
    <BaseTabs.Tab
      {...rest}
      nativeButton={false}
      render={render ?? ((anchor) => <a {...anchor} href={href} />)}
      className={clsx(OPTION, 'wren-tabs-tab')}
    />
  )
}

export function TabsPanel(props: TabsPanelProps) {
  const { className, ...rest } = props
  return <BaseTabs.Panel {...rest} className={clsx('wren-tabs-panel', className)} />
}

import { Tabs as BaseTabs } from '@base-ui/react/tabs'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'
import { tabLinkProps } from '../contract/tabs'

// Views of one thing side by side, drawn as Laper switches the views of a page (a project's
// Characters: Overview, Relationships, Casting): its segmented control, the same drawing as
// Segmented (the segmented recipe). The tabs stand on a track, the selected one lit on a thumb
// that slides to the next selected on Laper's spring, Base UI's indicator placing it; an icon
// given before a tab's words is drawn at 14px. Laper has no disabled tab: a disabled one fades
// as its disabled segment does.

export function Tabs(props: TabsProps) {
  const { className = '', ...rest } = props
  return <BaseTabs.Root {...rest} className={`flex flex-col ${className}`} />
}

/**
 * The track, as wide as its tabs. Where they outgrow their place it scrolls sideways, its
 * scrollbar hidden as the track's own edge bounds it. The thumb is Base UI's indicator, placed
 * by the variables it writes, and placed on the server already, so the first frame does not
 * slide it in from the start.
 */
export function TabsList(props: TabsListProps) {
  const { children, ...rest } = props
  return (
    <BaseTabs.List {...rest} className="segmented inline-flex max-w-full self-start overflow-x-auto scroll-hidden">
      <BaseTabs.Indicator
        renderBeforeHydration
        className="segment-thumb top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width)"
      />
      {children}
    </BaseTabs.List>
  )
}

/** A tab, a segment of the track: arrows reach a disabled one, which cannot be selected. */
const TAB = 'segment shrink-0'

export function Tab(props: TabProps) {
  return <BaseTabs.Tab {...props} className={TAB} />
}

/** A tab that is a link: an `<a>`, or the router's link given as `render`. */
export function TabLink(props: TabLinkProps) {
  return <BaseTabs.Tab {...tabLinkProps(props)} className={TAB} />
}

export function TabsPanel(props: TabsPanelProps) {
  return <BaseTabs.Panel {...props} />
}

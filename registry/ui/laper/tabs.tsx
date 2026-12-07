import { Tabs as BaseTabs } from '@base-ui/react/tabs'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'
import { tabLinkProps, useTabsList } from '../contract/tabs'
import { Truncate, TruncateTrigger } from './truncate'

// Views of one thing side by side, drawn as Laper switches the views of a page (a project's
// Characters: Overview, Relationships, Casting): its segmented control, the same drawing as
// Segmented (the segmented recipe). The tabs stand on a track, the selected one lit on a thumb
// that slides to the next selected on Laper's spring, Base UI's indicator placing it; an icon
// given before a tab's words is drawn at 14px. Laper has no disabled tab: a disabled one fades
// as its disabled segment does. A tab is never wider than the track: its words are cut, and
// shown whole on demand.

export function Tabs(props: TabsProps) {
  const { className = '', ...rest } = props
  return <BaseTabs.Root {...rest} className={`flex flex-col ${className}`} />
}

/**
 * The track, as wide as its tabs, and the list the row in it. Where they outgrow their place
 * the row scrolls sideways inside the track, its scrollbar hidden, fading at an end with more
 * past it; the tab the keyboard reaches, and the one selected, are brought into view.
 * The thumb is Base UI's indicator, placed by the variables it writes, and placed on the
 * server already, so the first frame does not slide it in from the start.
 */
export function TabsList(props: TabsListProps) {
  const { children, ...list } = useTabsList(props)
  return (
    <div className="segmented inline-flex max-w-full self-start">
      <BaseTabs.List {...list} className="segmented-row">
        <BaseTabs.Indicator
          renderBeforeHydration
          className="segment-thumb top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width)"
        />
        {children}
      </BaseTabs.List>
    </div>
  )
}

/** A tab, a segment of the track: arrows reach a disabled one, which cannot be selected. */
const TAB = 'segment shrink-0'

/** A tab's words, cut where the tab is narrower than they are. */
const Words = ({ children }: { children: React.ReactNode }) => (
  <span className="segment-words">
    <Truncate>{children}</Truncate>
  </span>
)

export function Tab(props: TabProps) {
  const { children, ...rest } = props
  return (
    <TruncateTrigger>
      <BaseTabs.Tab {...rest} className={TAB}>
        <Words>{children}</Words>
      </BaseTabs.Tab>
    </TruncateTrigger>
  )
}

/** A tab that is a link: an `<a>`, or the router's link given as `render`. */
export function TabLink(props: TabLinkProps) {
  return (
    <TruncateTrigger>
      <BaseTabs.Tab {...tabLinkProps(props)} className={TAB}>
        <Words>{props.children}</Words>
      </BaseTabs.Tab>
    </TruncateTrigger>
  )
}

export function TabsPanel(props: TabsPanelProps) {
  return <BaseTabs.Panel {...props} />
}

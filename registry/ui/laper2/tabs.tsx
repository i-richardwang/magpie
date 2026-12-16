import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { clsx } from 'clsx'

import type { TabLinkProps, TabProps, TabsListProps, TabsPanelProps, TabsProps } from '../contract/tabs'
import { tabLinkProps, useTabsList } from '../contract/tabs'
import { TRACK_ITEM, TRACK_THUMB, TrackWords, trackClass, trackRowClass } from './track'
import { TruncateTrigger } from './truncate'

// Views of one thing side by side, as Laper's tabs: drawn on the track of views
// (styles/laper2/parts/track.css), with what is its own in styles/laper2/components/tabs.css,
// the tabs 2px apart in a 36px well that scrolls where they outgrow it, the selected one in the
// ink on the plaque, which stands under the next one selected at once. A tab is never wider
// than the track: its words are cut, and shown whole on demand.

export function Tabs(props: TabsProps) {
  const { className, ...rest } = props
  return <BaseTabs.Root {...rest} className={clsx('laper2-tabs', className)} />
}

/**
 * The list is the track's row, on its ground. The thumb is Base UI's indicator, placed by the
 * variables it writes, before hydration too, so the selected tab stands on its plaque from the
 * first frame; Base UI hides it until it is placed, so the row's thumb is always measured. The
 * tab the keyboard reaches, and the one selected, are brought into view.
 */
export function TabsList(props: TabsListProps) {
  const { children, ...list } = useTabsList(props)
  return (
    <div className={trackClass('views', 'md')}>
      <BaseTabs.List {...list} data-measured="" className={trackRowClass('scrolls')}>
        <BaseTabs.Indicator renderBeforeHydration className={clsx(TRACK_THUMB, 'laper2-tabs-indicator')} />
        {children}
      </BaseTabs.List>
    </div>
  )
}

export function Tab(props: TabProps) {
  const { children, ...rest } = props
  return (
    <TruncateTrigger>
      <BaseTabs.Tab {...rest} className={TRACK_ITEM}>
        <TrackWords>{children}</TrackWords>
      </BaseTabs.Tab>
    </TruncateTrigger>
  )
}

/** A tab that is a link: an `<a>`, or the router's link given as `render`. */
export function TabLink(props: TabLinkProps) {
  return (
    <TruncateTrigger>
      <BaseTabs.Tab {...tabLinkProps(props)} className={TRACK_ITEM}>
        <TrackWords>{props.children}</TrackWords>
      </BaseTabs.Tab>
    </TruncateTrigger>
  )
}

export function TabsPanel(props: TabsPanelProps) {
  const { className, ...rest } = props
  return <BaseTabs.Panel {...rest} className={clsx('laper2-tabs-panel', className)} />
}

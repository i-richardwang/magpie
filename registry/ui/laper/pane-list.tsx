import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { Unavailable } from '../contract/card'
import type { PaneItemProps, PaneLinkProps, PaneListProps } from '../contract/pane-list'
import { InTurn, useArrival } from './arrival'
import { AvatarPlace } from './avatar'

/** The entries of a side panel, as Laper's leaderboard: one under another, a faint line under each, arriving one after another. */
export function PaneList(props: PaneListProps) {
  return (
    <ul aria-label={props['aria-label']}>
      <InTurn>{props.children}</InTurn>
    </ul>
  )
}

/** laper's own beyond the contract: a place in an order before the entry's avatar, a RankKey as Laper's leaderboard ranks its writers. */
interface PaneRank {
  rank?: React.ReactNode | undefined
}

/**
 * An entry, as a leaderboard entry: px-3 py-4, its rank centred in a 32px column (laper's own
 * `rank`), its avatar (an Avatar 44px and ringed, an icon 20px in the grey), then its name
 * (14px semibold, tight) with the quiet line 4px under it (12px), all 12px apart and on one
 * middle; then the leaderboard's wavy rule and what it holds in its quiet 12px (in from the
 * rank's column, where there is one), and under the pointer the row's faint light. The one
 * open in the page is filled, inset and rounded, as the current page is in the sidebar.
 */
export function PaneItem(props: PaneItemProps & PaneRank) {
  const held = props.unavailable ? <PaneUnavailable {...props.unavailable} /> : props.children
  return (
    <li
      style={useArrival()}
      className="rise relative isolate border-b border-line-soft px-3 py-4 transition-colors duration-(--duration-fast) ease-standard before:absolute before:inset-1 before:-z-10 before:rounded-lg hover:bg-hover-faint has-[a[aria-current=page]]:before:bg-selected"
    >
      <div className="flex items-center gap-3">
        {props.rank && <div className="flex w-8 shrink-0 justify-center">{props.rank}</div>}
        {props.avatar && (
          <div aria-hidden="true" className="flex shrink-0 items-center justify-center text-ink-2 [&>svg]:size-5">
            <AvatarPlace value="xl">{props.avatar}</AvatarPlace>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-title leading-tight font-semibold">{props.title}</h3>
          {props.description && (
            <p className="mt-1 truncate text-caption leading-none text-ink-2">{props.description}</p>
          )}
        </div>
      </div>
      {held && (
        <div className={`mt-4 text-caption text-ink-2 ${props.rank ? 'ml-11' : ''}`}>
          <WavyRule />
          {held}
        </div>
      )}
    </li>
  )
}

/** The leaderboard's hand-drawn line between an entry's name and what it holds. */
function WavyRule() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 8" preserveAspectRatio="none" className="mb-3 block h-2 w-full text-line">
      <path
        d="M0 7.1C3.2 7.1 2.4 1 5.6 1c.9 0 4.7 5.4 5.5 5.4.2 0 5.4-5.5 5.6-5.5 2.3 0 3.2 6 5.5 6 0 0 5.5-5.6 5.6-5.6 2 0 3.5 5.7 5.5 5.7 0 0 5.6-4.8 5.6-4.8 1.8 0 3.8 2.2 5.5 2.2 1.3 0 4.3-1.9 5.6-1.9 2.6 0 2.9 4.6 5.5 4.6 1.8 0 3.8-6.1 5.6-6.1 0 0 5.5 5.5 5.5 5.5 2.1 0 3.5-5.2 5.6-5.2 1.8 0 3.7 5.8 5.5 5.8 1.5 0 4.1-5.7 5.6-5.7 2.9 0 2.7 5.5 5.5 5.5.8 0 4.8-6 5.6-6 .2 0 5.4 5.5 5.6 5.5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.15"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

/**
 * The way to what an entry stands for, as its title: its words as they are, its hit area the
 * whole entry, ringed inside its edge while it has the keyboard (D3).
 */
export function PaneLink(props: PaneLinkProps) {
  const { current = false, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className:
          'cursor-default outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand/40',
      },
      current ? { 'aria-current': 'page' } : {},
      rest,
    ),
  })
}

/** What an entry shows in place of what it cannot: where it would be, a grey line saying what is wrong, and at its end the way to where it is put right, over the entry's link (D69). */
function PaneUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="relative flex items-center justify-between gap-3">
      <p className="text-caption text-ink-2">{reason}</p>
      {action}
    </div>
  )
}

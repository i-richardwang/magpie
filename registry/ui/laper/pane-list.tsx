import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { Unavailable } from '../contract/card'
import type { PaneItemProps, PaneLinkProps, PaneListProps } from '../contract/pane-list'
import { InTurn, useArrival } from './arrival'

/** The entries of a side panel, as Laper's leaderboard: one under another, a faint line under each, arriving one after another. */
export function PaneList(props: PaneListProps) {
  return (
    <ul aria-label={props['aria-label']}>
      <InTurn>{props.children}</InTurn>
    </ul>
  )
}

/**
 * An entry, as a leaderboard entry: py-4, its name (14px semibold), then what it holds, and
 * under the pointer the leaderboard row's faint light. Laper's entries start with a rank and an
 * avatar 12px in, with a quiet line under the name; these have neither, so they keep the
 * panel's gutter and line up with its title, and the quiet line sits at the end of the name's,
 * so an entry is no taller than what it holds (D25). The one open in the page is tinted as the
 * sub-page in view is (D18).
 */
export function PaneItem(props: PaneItemProps) {
  return (
    <li
      style={useArrival()}
      className="rise page-body relative border-b border-line-soft py-4 transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-faint has-[a[aria-current=page]]:bg-brand-tint"
    >
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <h3 className="truncate text-title leading-tight font-semibold">{props.title}</h3>
        {props.description && <p className="min-w-0 truncate text-caption text-ink-2">{props.description}</p>}
      </div>
      {props.unavailable ? (
        <PaneUnavailable {...props.unavailable} />
      ) : (
        props.children && <div className="mt-3">{props.children}</div>
      )}
    </li>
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
    <div className="relative mt-3 flex items-center justify-between gap-3">
      <p className="text-caption text-ink-2">{reason}</p>
      {action}
    </div>
  )
}

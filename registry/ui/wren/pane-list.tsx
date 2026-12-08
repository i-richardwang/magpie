import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { Unavailable } from '../contract/card'
import { currentPageProps } from '../contract/current'
import type { PaneItemProps, PaneLinkProps, PaneListProps } from '../contract/pane-list'
import { Truncate, TruncateTrigger } from './truncate'

// The entries of a side panel, drawn by styles/wren/components/pane-list.css as a list's rows:
// 4px inside what holds them (or as far as what holds them sets its words) and 2px apart, each
// 6px over and 12px in on an 8px-rounded tile, its name in the secondary ink and what it holds
// at the row's end, centred on it. An entry that opens what it stands for is lit under the
// pointer; the one open in the page is filled a step deeper, its name in the ink and its weight.

export function PaneList(props: PaneListProps) {
  return (
    <ul aria-label={props['aria-label']} className="wren-pane-list">
      {props.children}
    </ul>
  )
}

/**
 * What stands for it (an icon, an Avatar), then its name over its quiet line, and what it holds
 * at the row's end, or under the name where the name would have to break a word, or keep less
 * than five characters' room, to stand beside it. The name is whole, over as many lines as it
 * takes; the quiet line is cut where it runs past its own, and shown whole on demand (Truncate).
 */
export function PaneItem(props: PaneItemProps) {
  const { title, description, unavailable, avatar, children } = props
  // Its cut words are shown whole from the whole entry, which its title's link covers.
  return (
    <TruncateTrigger wraps>
      <li className="wren-pane-item">
        {avatar && (
          <span aria-hidden="true" className="wren-pane-avatar">
            {avatar}
          </span>
        )}
        <div className="wren-pane-main">
          <div className="wren-pane-body">
            <h3 className="wren-pane-title">{title}</h3>
            {description && (
              <p className="wren-pane-description">
                <Truncate>{description}</Truncate>
              </p>
            )}
          </div>
          {unavailable ? (
            <PaneUnavailable {...unavailable} />
          ) : (
            children && <div className="wren-pane-extra">{children}</div>
          )}
        </div>
      </li>
    </TruncateTrigger>
  )
}

/** The way to what an entry stands for, as its name: its hit area the whole entry, ringed while it has the keyboard. */
export function PaneLink(props: PaneLinkProps) {
  const { current, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'wren-pane-link' }, currentPageProps(current), rest),
  })
}

/** In place of what it cannot show, at the entry's end: what is wrong, quietly, then the way to put it right, over the entry's link. */
function PaneUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="wren-pane-unavailable">
      <p className="wren-pane-reason">{reason}</p>
      {action}
    </div>
  )
}

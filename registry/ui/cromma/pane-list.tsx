import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { Unavailable } from '../contract/card'
import { currentPageProps } from '../contract/current'
import type { PaneItemProps, PaneLinkProps, PaneListProps } from '../contract/pane-list'
import { Truncate, TruncateTrigger } from './truncate'

// The entries of a side panel, drawn by styles/cromma/components/pane-list.css as the pages of
// CrommaCode's settings are listed, and as the sidebar's rows are (shell.css): pills 2px apart, each
// an icon before a caption's words, what it holds in the secondary ink at its end. An entry that
// opens what it stands for lights under the pointer, and the one open in the page stands on the
// selected fill.

export function PaneList(props: PaneListProps) {
  return (
    <ul aria-label={props['aria-label']} className="cromma-pane-list">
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
      <li className="cromma-pane-list-item">
        {avatar && (
          <span aria-hidden="true" className="cromma-pane-list-avatar">
            {avatar}
          </span>
        )}
        <div className="cromma-pane-list-main">
          <div className="cromma-pane-list-body">
            <h3 className="cromma-pane-list-title">{title}</h3>
            {description && (
              <p className="cromma-pane-list-description">
                <Truncate>{description}</Truncate>
              </p>
            )}
          </div>
          {unavailable ? (
            <PaneUnavailable {...unavailable} />
          ) : (
            children && <div className="cromma-pane-list-extra">{children}</div>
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
    props: mergeProps<'a'>({ className: 'cromma-pane-list-link' }, currentPageProps(current), rest),
  })
}

/** In place of what it cannot show, at the entry's end: what is wrong, quietly, then the way to put it right, over the entry's link. */
function PaneUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="cromma-pane-list-unavailable">
      <p className="cromma-pane-list-reason">{reason}</p>
      {action}
    </div>
  )
}

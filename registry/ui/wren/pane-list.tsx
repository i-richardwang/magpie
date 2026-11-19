import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { Unavailable } from '../contract/card'
import type { PaneItemProps, PaneLinkProps, PaneListProps } from '../contract/pane-list'

// The entries of a side panel, drawn by styles/wren/components/pane-list.css as a list's rows:
// 2px apart, each 6px over and 12px in on an 8px-rounded tile. An entry that opens what it
// stands for has its name in the secondary ink, lit and inked under the pointer; the one open
// in the page is filled, its name in the ink and its weight.

export function PaneList(props: PaneListProps) {
  return (
    <ul aria-label={props['aria-label']} className="wren-pane-list">
      {props.children}
    </ul>
  )
}

/** wren's own beyond the contract: a short note at the entry's end (a count, a date, a key). */
interface PaneExtra {
  extra?: React.ReactNode | undefined
}

/** Its name over its quiet line, then what it holds; the note at its end. */
export function PaneItem(props: PaneItemProps & PaneExtra) {
  const { title, description, unavailable, extra, children } = props
  return (
    <li className="wren-pane-item">
      <div className="wren-pane-body">
        <h3 className="wren-pane-title">{title}</h3>
        {description && <p className="wren-pane-description">{description}</p>}
        {unavailable ? (
          <PaneUnavailable {...unavailable} />
        ) : (
          children && <div className="wren-pane-content">{children}</div>
        )}
      </div>
      {extra && <div className="wren-pane-extra">{extra}</div>}
    </li>
  )
}

/** The way to what an entry stands for, as its name: its hit area the whole entry, ringed while it has the keyboard. */
export function PaneLink(props: PaneLinkProps) {
  const { current, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: 'wren-pane-link',
        // A router's link says it is the one open itself; a plain one is told.
        ...(current ? { 'aria-current': 'page' as const } : {}),
      },
      rest,
    ),
  })
}

/** In place of what it cannot show: what is wrong, quietly, and the way to put it right at the line's end, over the entry's link. */
function PaneUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="wren-pane-unavailable">
      <p className="wren-pane-reason">{reason}</p>
      {action}
    </div>
  )
}

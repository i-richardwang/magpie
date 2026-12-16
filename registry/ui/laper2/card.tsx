import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { CardGridProps, CardLinkProps, CardProps, CardSkeletonProps, Unavailable } from '../contract/card'
import { frame } from '../contract/frame'
import { Skeleton } from './skeleton'
import { Truncate, TruncateTrigger } from './truncate'

// Cards, drawn by styles/laper2/components/card.css as Laper's AppleCard: the chassis's paper,
// 32-rounded and set lower than a page, in columns at least 240px wide. A card's name, on two
// lines at most, over its quiet line, on one, each cut where it runs past them and shown whole on
// demand (Truncate); what it holds at its foot, framed by the card (docs/contract.md, Frames). A
// card that opens its page swells under the pointer and gives as it is pressed.

/** The cards side by side, in as many columns at least 240px wide as fit, 16px apart. */
export function CardGrid(props: CardGridProps) {
  return (
    <ul aria-label={props['aria-label']} className="laper2-card-grid">
      {props.children}
    </ul>
  )
}

/** The contract's Card. */
export function Card(props: CardProps) {
  const { title, description, unavailable, children } = props
  // Its cut words are shown whole from the whole card, which its title's link covers.
  return (
    <TruncateTrigger wraps>
      <li className="laper2-chassis laper2-card">
        <div className="laper2-card-heading">
          <h3 className="laper2-card-title">
            <Truncate lines={2}>{title}</Truncate>
          </h3>
          {description && (
            <p className="laper2-card-description">
              <Truncate>{description}</Truncate>
            </p>
          )}
        </div>
        {unavailable ? (
          <CardUnavailable {...unavailable} />
        ) : (
          children && (
            <div {...frame('inset')} className="laper2-card-foot">
              {children}
            </div>
          )
        )}
      </li>
    </TruncateTrigger>
  )
}

/** The way to the page a card stands for, as its name: its hit area the whole card. */
export function CardLink(props: CardLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'laper2-card-link' }, rest),
  })
}

/** A card while it is read, as Laper's project tiles wait: its name held by a 16px bar, its quiet line by a 12px one, over what its caller holds. */
export function CardSkeleton(props: CardSkeletonProps) {
  return (
    <li aria-hidden="true" className="laper2-chassis laper2-card">
      <div className="laper2-card-heading">
        <Skeleton className="laper2-card-skeleton-title" />
        <Skeleton className="laper2-card-skeleton-description" />
      </div>
      {props.children && <div className="laper2-card-foot">{props.children}</div>}
    </li>
  )
}

/** In place of what it cannot show, at its foot: what is wrong, quietly, and the way to put it right at the line's end, over the card's link. */
function CardUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="laper2-card-unavailable">
      <p className="laper2-card-reason">{reason}</p>
      {action}
    </div>
  )
}

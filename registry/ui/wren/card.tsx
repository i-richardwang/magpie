import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type {
  CardGridProps,
  CardLinkProps,
  CardSkeletonProps,
  CardProps as ContractProps,
  Unavailable,
} from '../contract/card'
import { frame } from '../contract/frame'
import { SkeletonText } from './skeleton'
import { Truncate, TruncateTrigger } from './truncate'

// Cards, drawn by styles/wren/components/card.css as an outlined block on the page's ground,
// laid out in columns at least 280px wide: a card's name, on two lines at most, over its quiet
// line, on one, each cut where it runs past them and shown whole on demand (Truncate); what it
// holds at its foot, framed by the card (docs/contract.md, Frames). A card that opens its page
// has its edge deepened under the pointer.

/** The cards side by side, in as many columns at least 280px wide as fit, one on a phone. */
export function CardGrid(props: CardGridProps) {
  return (
    <ul aria-label={props['aria-label']} className="wren-card-grid">
      {props.children}
    </ul>
  )
}

/** The contract's Card, with what only wren's takes. */
export type CardProps = ContractProps & {
  /** An icon on a square tile leading the card, marking what kind of thing it stands for. */
  icon?: React.ReactNode | undefined
}

export function Card(props: CardProps) {
  const { title, description, unavailable, icon, children } = props
  // Its cut words are shown whole from the whole card, which its title's link covers.
  return (
    <TruncateTrigger wraps>
      <li className="wren-card">
        <div className="wren-card-identity">
          {icon && (
            <span aria-hidden="true" className="wren-card-icon">
              {icon}
            </span>
          )}
          <div className="wren-card-heading">
            <h3 className="wren-card-title">
              <Truncate lines={2}>{title}</Truncate>
            </h3>
            {description && (
              <p className="wren-card-description">
                <Truncate>{description}</Truncate>
              </p>
            )}
          </div>
        </div>
        {unavailable ? (
          <CardUnavailable {...unavailable} />
        ) : (
          children && (
            <div {...frame('inset')} className="wren-card-foot">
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
    props: mergeProps<'a'>({ className: 'wren-card-link' }, rest),
  })
}

/** A card while it is read: its name held by a line of the heading's height, its quiet line by one of the caption's, over what its caller holds. */
export function CardSkeleton(props: CardSkeletonProps) {
  return (
    <li aria-hidden="true" className="wren-card">
      <div className="wren-card-heading">
        <SkeletonText size="heading" className="wren-card-skeleton-title" />
        <SkeletonText size="caption" className="wren-card-skeleton-description" />
      </div>
      {props.children && <div className="wren-card-foot">{props.children}</div>}
    </li>
  )
}

/** In place of what it cannot show, at its foot: what is wrong, quietly, and the way to put it right at the line's end, over the card's link. */
function CardUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="wren-card-unavailable">
      <p className="wren-card-reason">{reason}</p>
      {action}
    </div>
  )
}

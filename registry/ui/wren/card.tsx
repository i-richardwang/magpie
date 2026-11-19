import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { ArrowRight } from 'lucide-react'

import type { CardGridProps, CardLinkProps, CardProps, CardSkeletonProps, Unavailable } from '../contract/card'
import { SkeletonText } from './skeleton'

// Cards, drawn by styles/wren/components/card.css as an outlined block on the page's ground,
// laid out in columns at least 480px wide: a card's name over its quiet line, what it holds at
// its foot. A card that opens its page has its edge deepened under the pointer and an arrow at
// the end of its name, which leans toward the page.

/** The cards side by side, in as many columns at least 480px wide as fit, one on a phone. */
export function CardGrid(props: CardGridProps) {
  return (
    <ul aria-label={props['aria-label']} className="wren-card-grid">
      {props.children}
    </ul>
  )
}

/** wren's own beyond the contract: an icon on a tile leading the card, marking what kind of thing it stands for. */
interface CardIcon {
  icon?: React.ReactNode | undefined
}

export function Card(props: CardProps & CardIcon) {
  const { title, description, unavailable, icon, children } = props
  return (
    <li className="wren-card">
      <div className="wren-card-identity">
        {icon && (
          <span aria-hidden="true" className="wren-card-icon">
            {icon}
          </span>
        )}
        <div className="wren-card-heading">
          <h3 className="wren-card-title">{title}</h3>
          {description && <p className="wren-card-description">{description}</p>}
        </div>
      </div>
      {unavailable ? (
        <CardUnavailable {...unavailable} />
      ) : (
        children && <div className="wren-card-foot">{children}</div>
      )}
    </li>
  )
}

/** The way to the page a card stands for, as its name: its hit area the whole card, with the arrow that leans toward the page. */
export function CardLink(props: CardLinkProps) {
  const { render, children, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: 'wren-card-link',
        children: (
          <>
            {children}
            <span aria-hidden="true" className="wren-card-arrow">
              <ArrowRight size={16} />
            </span>
          </>
        ),
      },
      rest,
    ),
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

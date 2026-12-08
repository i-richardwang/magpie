import { clsx } from 'clsx'

import { SkeletonText } from './skeleton'

// What one thing is, property by property, drawn by styles/wren/components/descriptions.css: a list
// of terms and their values as wide as they are, each name in the hint's grey before its value, in
// as many columns as asked and as a narrow screen has room for, under a title where it has one. A
// list of numbers sets its values at the end; a boxed list draws each pair in a cell of a grid,
// its names on a faint ground, and inside a framed surface (docs/contract.md, Frames) keeps its
// rules and lets its edge go.

/** One property: what it is called, and its value. */
export interface DescriptionsItem {
  /** Tells it apart from the others in the list. */
  key: React.Key
  label: React.ReactNode
  children: React.ReactNode
  /** How many of the list's columns it stretches across: 1 unless given, at most `column`. */
  span?: number | undefined
}

export interface DescriptionsProps {
  items: readonly DescriptionsItem[]
  /** How many properties stand side by side: 1 unless given; fewer on a narrow screen. */
  column?: number | undefined
  /** Each name and value in a cell of a ruled grid, edged, its names on a faint ground. */
  bordered?: boolean | undefined
  /** A colon after each name: true unless given. */
  colon?: boolean | undefined
  /** What the list is about, over it. */
  title?: React.ReactNode | undefined
  /** What stands at the end of the title's line: a button acting on the whole of it. */
  extra?: React.ReactNode | undefined
  /** How wide the names' column is, so that lists one under another line up: as wide as the longest name unless given. */
  labelWidth?: number | string | undefined
  /** Each value at the end of its row, in figures of one width: a list of numbers. */
  justified?: boolean | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

export function Descriptions(props: DescriptionsProps) {
  const { items, column = 1, bordered = false, colon = true, title, extra, labelWidth, justified, className } = props
  const list = (
    <dl
      className={clsx(
        'wren-descriptions-list',
        column > 1 && 'wren-descriptions-columns',
        justified && 'wren-descriptions-justified',
      )}
      style={{ '--wren-descriptions-column': Math.max(column, 1) } as React.CSSProperties}
    >
      {items.map((item) => (
        <div
          key={item.key}
          className="wren-descriptions-pair"
          style={
            item.span === undefined
              ? undefined
              : ({ '--wren-descriptions-span': Math.max(Math.round(item.span), 1) } as React.CSSProperties)
          }
        >
          <dt className="wren-descriptions-label" style={{ width: labelWidth }}>
            {item.label}
            {colon && ':'}
          </dt>
          <dd className="wren-descriptions-content">{item.children}</dd>
        </div>
      ))}
    </dl>
  )
  return (
    <div className={clsx('wren-descriptions', bordered && 'wren-descriptions-bordered', className)}>
      {(title || extra) && (
        <div className="wren-descriptions-header">
          <div className="wren-descriptions-title">{title}</div>
          {extra && <div>{extra}</div>}
        </div>
      )}
      {list}
    </div>
  )
}

/** The widths a value still loading is drawn at, in turn down the list; a number's is short. */
const VALUE_WIDTHS = [
  'wren-descriptions-skeleton-long',
  'wren-descriptions-skeleton-short',
  'wren-descriptions-skeleton-longest',
]

/** A Descriptions of `rows` properties still loading, `justified` alike: each name and value a line of its type held, hidden from assistive technology. */
export function DescriptionsSkeleton(props: { rows: number; justified?: boolean | undefined }) {
  const { rows, justified } = props
  const items = Array.from({ length: rows }, (_, row) => ({
    key: row,
    label: <SkeletonText size="control" className="wren-descriptions-skeleton-label" />,
    children: (
      <SkeletonText
        size="control"
        className={justified ? 'wren-descriptions-skeleton-figure' : VALUE_WIDTHS[row % VALUE_WIDTHS.length]}
      />
    ),
  }))
  return (
    <div aria-hidden="true">
      <Descriptions items={items} colon={false} justified={justified} />
    </div>
  )
}

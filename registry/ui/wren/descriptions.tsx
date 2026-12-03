import { clsx } from 'clsx'

import { Skeleton } from './skeleton'

// What one thing is, property by property, drawn by styles/wren/components/descriptions.css: a list
// of terms and their values as wide as they are, each name in the hint's grey before its value, in
// as many columns as asked, under a title where it has one. A list of numbers sets its values at
// the end; a boxed list draws each pair in a cell of a table, its names on a faint ground, and
// inside a framed surface (docs/contract.md, Frames) keeps its rules and lets its edge go.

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
  /** How many properties stand side by side: 1 unless given. */
  column?: number | undefined
  /** Each pair in a cell of a table, edged, its names on a faint ground. */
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

/**
 * Where each property's name and value stand on the grid: a name and its value to each column, a
 * row filled before the next; and whether they stand in the first row, which no rule is drawn over.
 */
function placed(items: readonly DescriptionsItem[], column: number) {
  let at = 0
  let first = true
  return items.map((item, index) => {
    const span = Math.min(Math.max(item.span ?? 1, 1), column)
    if (at + span > column) at = 0
    if (at === 0 && index > 0) first = false
    const start = at * 2 + 1
    at = (at + span) % column
    return { item, first, label: start, value: `${start + 1} / span ${span * 2 - 1}` }
  })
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
      style={{ gridTemplateColumns: `repeat(${column}, auto minmax(0, 1fr))` }}
    >
      {placed(items, column).map(({ item, first, label, value }) => (
        <div key={item.key} className={clsx('wren-descriptions-pair', first && 'wren-descriptions-first')}>
          <dt className="wren-descriptions-label" style={{ gridColumn: label, width: labelWidth }}>
            {item.label}
            {colon && ':'}
          </dt>
          <dd className="wren-descriptions-content" style={{ gridColumn: value }}>
            {item.children}
          </dd>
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

/** A Descriptions of `rows` properties still loading, `justified` alike: each name and value a placeholder, hidden from assistive technology. */
export function DescriptionsSkeleton(props: { rows: number; justified?: boolean | undefined }) {
  const { rows, justified } = props
  const items = Array.from({ length: rows }, (_, row) => ({
    key: row,
    label: <Skeleton className="wren-descriptions-skeleton wren-descriptions-skeleton-label" />,
    children: (
      <Skeleton
        className={clsx(
          'wren-descriptions-skeleton',
          justified ? 'wren-descriptions-skeleton-figure' : VALUE_WIDTHS[row % VALUE_WIDTHS.length],
        )}
      />
    ),
  }))
  return (
    <div aria-hidden="true">
      <Descriptions items={items} colon={false} justified={justified} />
    </div>
  )
}

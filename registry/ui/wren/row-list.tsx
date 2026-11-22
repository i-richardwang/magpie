import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'

import type { RowButtonProps, RowLinkProps, RowListProps, RowListSkeletonProps, RowProps } from '../contract/row-list'
import { RowListRoot } from '../contract/row-list'
import { SectionEmpty } from './section'
import { keepsOwnSize } from './setting-row'

// The rows of a list, drawn by styles/wren/components/row-list.css as a group of settings holds its
// rows: 16px in from the card's sides and ruled from the row before it. A fact's name stands in a
// column of its own before what it is; a control stands at the row's end as a SettingRow's does,
// in its column, or at its own size where it is inline and given no `width`. A row that opens
// what it stands for is lit as a list's row is, on a tile 4px in from its edges.

/** With no rows, it says `empty` where they would start, or is not drawn. */
export function RowList(props: RowListProps) {
  return <RowListRoot {...props} className="wren-row-list" Empty={SectionEmpty} />
}

/** What the row holds, as a fact (its name, then what it is) or as it is given, with the control at its end. */
export function Row(props: RowProps) {
  const { label, control, width, inline = false, children } = props
  return (
    <li
      className={clsx(
        'wren-ruled-row wren-row',
        label !== undefined && 'wren-row-fact',
        control &&
          (label !== undefined || keepsOwnSize(inline, width) ? 'wren-ruled-row-own' : 'wren-ruled-row-stacks'),
      )}
    >
      {label !== undefined ? (
        <>
          <span className="wren-row-label">{label}</span>
          <span className="wren-row-value">{children}</span>
        </>
      ) : (
        <div className="wren-row-content">{children}</div>
      )}
      {control && <div className="wren-ruled-row-end wren-row-end">{control}</div>}
    </li>
  )
}

/** The list while its rows are read: `rows` rows laid out as a Row is, each holding the skeletons in `children`. */
export function RowListSkeleton(props: RowListSkeletonProps) {
  const { rows, ...row } = props
  return (
    <ul aria-hidden="true" className="wren-row-list">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <Row key={index} {...row} />
      ))}
    </ul>
  )
}

/** The way into what a row opens: a button whose hit area is the row's tile, lit under the pointer and ringed while it has the keyboard. */
export function RowButton(props: RowButtonProps) {
  return <BaseButton {...props} className="wren-row-target" />
}

/** The way to the page a row stands for: a link whose hit area is the row's tile, or a Table's whole row. */
export function RowLink(props: RowLinkProps) {
  const { render, ...rest } = props
  return useRender({ defaultTagName: 'a', render, props: mergeProps<'a'>({ className: 'wren-row-target' }, rest) })
}

import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'

import type { RowButtonProps, RowLinkProps, RowListProps, RowListSkeletonProps, RowProps } from '../contract/row-list'
import { RowListRoot } from '../contract/row-list'
import { SectionEmpty } from './section'
import { CONTROL_WIDTHS, keepsOwnSize } from './setting-row'

// The rows of a list, drawn by styles/laper2/components/row-list.css as Laper's settings rows
// are (ruled-row.css): 20px in from the card's sides, parted by Laper's seam. A fact's name
// leads its row and what it is ends it; a control stands at the row's end as a SettingRow's
// does, at its kind's width, or at its own size where it is inline and given no `width`. A row
// that opens what it stands for lights as Laper's credits ledger lights its rows.

/** With no rows, it says `empty` where they would start, or is not drawn. */
export function RowList(props: RowListProps) {
  return <RowListRoot {...props} className="laper2-row-list" Empty={SectionEmpty} />
}

/** What the row holds, as a fact (its name, then what it is) or as it is given, with the control at its end. */
export function Row(props: RowProps) {
  const { label, control, width, inline = false, children } = props
  const fact = label !== undefined
  const ownSize = fact || keepsOwnSize(inline, width)
  return (
    <li
      className={clsx(
        'laper2-ruled-row laper2-row',
        fact && 'laper2-row-fact',
        control && (ownSize ? 'laper2-ruled-row-own' : ['laper2-ruled-row-stacks', CONTROL_WIDTHS[width ?? 'input']]),
      )}
    >
      {fact ? (
        <>
          <span className="laper2-row-label">
            <span className="laper2-row-name">{label}</span>
          </span>
          <span className="laper2-row-value">{children}</span>
        </>
      ) : (
        <div className="laper2-row-content">{children}</div>
      )}
      {control && <div className="laper2-ruled-row-end laper2-row-end">{control}</div>}
    </li>
  )
}

/** The list while its rows are read: `rows` rows laid out as a Row is, each holding the skeletons in `children`. */
export function RowListSkeleton(props: RowListSkeletonProps) {
  const { rows, ...row } = props
  return (
    <ul aria-hidden="true" className="laper2-row-list">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <Row key={index} {...row} />
      ))}
    </ul>
  )
}

/** The way into what a row opens: a button whose hit area is the whole row, which lights under the pointer and is ringed while it has the keyboard. */
export function RowButton(props: RowButtonProps) {
  return <BaseButton {...props} className="laper2-row-target" />
}

/** The way to the page a row stands for: a link whose hit area is the whole row, or a Table's whole row. */
export function RowLink(props: RowLinkProps) {
  const { render, ...rest } = props
  return useRender({ defaultTagName: 'a', render, props: mergeProps<'a'>({ className: 'laper2-row-target' }, rest) })
}

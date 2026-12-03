import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { RowButtonProps, RowLinkProps, RowListProps, RowListSkeletonProps, RowProps } from '../contract/row-list'
import { RowListRoot } from '../contract/row-list'
import { SectionEmpty } from './section'
import { CONTROL_SIDE, controlWidth, inlineName } from './setting-row'

/**
 * The rows of a list in a card, a line between each two and none after the last, as
 * Laper's lists draw them. With no rows it says `empty` where they would start, or, given
 * nothing to say, is not drawn.
 */
export function RowList(props: RowListProps) {
  return <RowListRoot {...props} className="divide-y divide-line" Empty={SectionEmpty} />
}

/** A Row's name and its control: side by side, centred, whenever the card has room for both (@sm, as a SettingRow), stacked on a phone's. */
const CONTROL_ROW = 'flex flex-col gap-2 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-6'

/**
 * A fact, as Laper's Account › Joined row: its name leading in the row's medium weight, what it
 * is at the end, both level with the top, 24px above and below as a settings row; with a
 * control (a small icon, such as a copy button), the control just before what it is, so that
 * what it is still ends where every fact's does, all three on the row's middle. A row with a
 * control is Laper's Account › Logout row, as tall; a row of data alone, its credit
 * history's, 16px. The name is whole, over as many lines as it takes, and keeps room for five
 * characters however long what it is, which wraps in the rest.
 */
const FACT_ROW = 'flex justify-between gap-20 py-6'

/** A Row's name and a small control (`inline`): side by side at every width, aligned to their start, as a SettingRow's (inlineName). */
const INLINE_ROW = 'flex items-start justify-between gap-6'

/**
 * One entry of a RowList: inset as far as the card's header, 12px as Laper's list rows, lit as
 * a row of data is. It is there at once, as Laper's list rows are; only cards arrive in turn.
 * A fact sets its name and value apart on one line; with a `control`, what the row holds is
 * its name, the control beside it placed as a SettingRow's (controlWidth, inlineName): at its
 * width, or at its own where it is inline and given none (a danger zone's button), level with
 * the top of the name however many lines it runs to (CONTROL_SIDE). Not inline, the control's
 * side is a block, so a field fills it and a Button keeps its own width. A fact's control comes
 * just before what it is, at its own width. Beyond the contract it takes `className`, more
 * classes for the row, which lay out what it holds.
 */
export function Row(props: RowProps & { className?: string | undefined }) {
  const { className = '', label, control, width, inline = false, children } = props
  const layout =
    label !== undefined
      ? `${FACT_ROW} ${control ? 'items-center' : 'items-start'}`
      : control
        ? `py-6 ${inline ? INLINE_ROW : CONTROL_ROW}`
        : 'py-4'
  return (
    <li className={`row-light relative px-6 text-caption ${layout} ${className}`}>
      {label !== undefined ? (
        <>
          <span className="max-w-60 min-w-[min(5ic,100%)] font-medium wrap-anywhere">{label}</span>
          <span className="flex min-w-0 flex-1 items-center justify-end gap-1.5 text-right">
            {control && <span className="flex shrink-0">{control}</span>}
            <span className="min-w-0">{children}</span>
          </span>
        </>
      ) : (
        <>
          {inline ? <div className={`min-w-0 ${inlineName(width)}`}>{children}</div> : children}
          {control && (
            <div className={`${inline ? CONTROL_SIDE : 'min-w-0'} ${controlWidth(width, inline)}`}>{control}</div>
          )}
        </>
      )}
    </li>
  )
}

/**
 * A list while its rows load: `rows` of them, each laid out as a Row is (`rowClassName`, a
 * fact's name, a control, inline or not) and holding the skeletons in `children`, hidden from
 * assistive technology.
 */
export function RowListSkeleton(props: RowListSkeletonProps & { rowClassName?: string | undefined }) {
  const { rows, rowClassName, label, control, width, inline, children } = props
  return (
    <ul aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <Row key={index} className={rowClassName} label={label} control={control} width={width} inline={inline}>
          {children}
        </Row>
      ))}
    </ul>
  )
}

/** What a row's way in is drawn as: its words as they are, its hit area stretched over the row, which lights while it has the keyboard. */
const ROW_TARGET = 'cursor-default text-left outline-none after:absolute after:inset-0'

/**
 * The way into what a row opens: a button whose hit area is stretched over the whole Row, which
 * lights while it has the keyboard. Beyond the contract it takes `className`, more classes for
 * the button, where it sits among what the row holds.
 */
export function RowButton(props: RowButtonProps & { className?: string | undefined }) {
  const { className = '', ...rest } = props
  return <BaseButton {...rest} className={`${ROW_TARGET} ${className}`} />
}

/** The way to the page a row stands for: a link whose hit area is stretched over the whole Row or TableRow, which lights while it has the keyboard. */
export function RowLink(props: RowLinkProps) {
  const { render, ...rest } = props
  return useRender({ defaultTagName: 'a', render, props: mergeProps<'a'>({ className: ROW_TARGET }, rest) })
}

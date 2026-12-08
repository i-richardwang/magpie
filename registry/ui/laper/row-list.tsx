import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { RowButtonProps, RowLinkProps, RowListProps, RowListSkeletonProps, RowProps } from '../contract/row-list'
import { RowListRoot } from '../contract/row-list'
import { SectionEmpty } from './section'
import { CONTROL_SIDE, controlWidth, inlineName, inlineRow } from './setting-row'

/**
 * The rows of a list in a card, a line between each two and none after the last, as
 * Laper's lists draw them. With no rows it says `empty` where they would start, or, given
 * nothing to say, is not drawn. Standing flush in a frame of rows (a Section's card), it takes
 * the frame's corners where it meets them, so the first row and the last, lit or ringed, keep
 * inside the card's (Entry).
 */
export function RowList(props: RowListProps) {
  return (
    <RowListRoot
      {...props}
      className="divide-y divide-line on-rows:first:rounded-t-[inherit] on-rows:last:rounded-b-[inherit]"
      Empty={SectionEmpty}
    />
  )
}

/** A Row's name and its control: side by side, centred, whenever the card has room for both (@sm, as a SettingRow), stacked on a phone's. */
const CONTROL_ROW = 'flex flex-col gap-2 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-6'

/**
 * A fact, as Laper's settings row (its Account › Joined row), 24px above and below: its name
 * in the row's medium weight, up to Laper's 240px and whole over as many lines as it takes, and
 * what it is. Where the two fit side by side, the name leads and what it is ends the row, at
 * least Laper's 80px apart, both level with the top; where they do not, what it is goes under
 * the name, from the row's start, as Laper's stacked settings row (its vstack) holds what is
 * too wide to stand beside its name. A control (a small icon, such as a copy button) stands just
 * before what it is, all on the middle of the row, so that beside the name what it is still
 * ends where every fact's does. It stands out by the room its button keeps round its icon (4px
 * of a small icon button's), so where what it is goes under the name, the icon starts where the
 * name does.
 */
const FACT_ROW = 'flex flex-wrap justify-between gap-x-20 gap-y-2 py-6'

/** What a fact is, with its control: as wide as it is long, or, alone on its line, as the row; a word with no room to break (an address) breaks where it meets the row's end. */
const FACT_VALUE = 'flex min-w-0 items-center gap-1.5 wrap-break-word'

/**
 * What a fact is while it is read: a placeholder of no length of its own, so it never sends the
 * row onto a second line, the row standing for a fact that fits beside its name, as most do;
 * it takes the rest of the line, its bar at the row's end, shortened where the line is short.
 */
const FACT_PLACEHOLDER = 'flex min-w-0 flex-1 basis-0 items-center justify-end gap-1.5'

/**
 * One entry of a RowList: inset as far as the card's header, 12px as Laper's list rows, lit as
 * a row of data is. It is there at once, as Laper's list rows are; only cards arrive in turn.
 * A fact sets its name and what it is apart (FACT_ROW); with a `control`, what the row holds is
 * its name, the control beside it placed as a SettingRow's (controlWidth, inlineName,
 * inlineRow): at its width, or at its own where it is inline and given none (a danger zone's
 * button), level with the top of the name however many lines it runs to (CONTROL_SIDE), or
 * under it where it is inline, given a width, and would not fit beside it whole. Not inline,
 * the control's side is a block, so a field fills it and a Button keeps its own width. A fact's
 * control stands beside what it is, at its own width. Beyond the contract it takes
 * `className`, more classes for the row, which lay out what it holds. The first row's top
 * corners and the last's bottom ones are the list's, so where the list is a card's its light
 * and its ring run inside the card's corners; the other corners are square.
 */
export function Row(props: RowProps & { className?: string | undefined }) {
  return <Entry {...props} />
}

/** A Row, or, `placeholder`, one of a RowListSkeleton's, its fact's value a placeholder (FACT_PLACEHOLDER). */
function Entry(props: RowProps & { className?: string | undefined; placeholder?: boolean | undefined }) {
  const { className = '', label, control, width, inline = false, placeholder = false, children } = props
  const layout =
    label !== undefined
      ? `${FACT_ROW} ${control ? 'items-center' : 'items-start'}`
      : control
        ? `py-6 ${inline ? inlineRow(width, 'gap-y-2') : CONTROL_ROW}`
        : 'py-4'
  return (
    <li
      className={`row-light row-ring relative px-6 text-caption first:rounded-t-[inherit] last:rounded-b-[inherit] ${layout} ${className}`}
    >
      {label !== undefined ? (
        <>
          <span className="max-w-60 font-medium wrap-anywhere">{label}</span>
          <span className={placeholder ? FACT_PLACEHOLDER : FACT_VALUE}>
            {control && <span className="-ms-1 flex shrink-0">{control}</span>}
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
 * assistive technology. A fact's value is a placeholder that gives way rather than wraps
 * (FACT_PLACEHOLDER), so the rows are as tall as facts beside their names.
 */
export function RowListSkeleton(props: RowListSkeletonProps & { rowClassName?: string | undefined }) {
  const { rows, rowClassName, ...row } = props
  return (
    <ul aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <Entry key={index} placeholder className={rowClassName} {...row} />
      ))}
    </ul>
  )
}

/**
 * What a row's way in is drawn as: its words as they are, never wider than their place, so
 * words cut short are cut at its edge, and its hit area stretched over the row. It is marked
 * (`data-row-target`) for the row, which lights and is ringed while it has the keyboard, at the
 * row's own corners (row-light, row-ring; a table's row as far as it shows, row-in-view).
 */
const ROW_TARGET = 'own:max-w-full cursor-default text-left outline-none after:absolute after:inset-0'

/**
 * The way into what a row opens: a button whose hit area is stretched over the whole Row, which
 * lights and is ringed while it has the keyboard. Beyond the contract it takes `className`, more
 * classes for the button, where it sits among what the row holds.
 */
export function RowButton(props: RowButtonProps & { className?: string | undefined }) {
  const { className = '', ...rest } = props
  return <BaseButton {...rest} data-row-target="" className={`${ROW_TARGET} ${className}`} />
}

/** The way to the page a row stands for: a link whose hit area is stretched over the whole Row or TableRow, which lights and is ringed while it has the keyboard. */
export function RowLink(props: RowLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: { ...mergeProps<'a'>({ className: ROW_TARGET }, rest), 'data-row-target': '' },
  })
}

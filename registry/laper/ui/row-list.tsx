import type { LinkProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { Children } from 'react'

import type { ControlWidth } from './field'
import { CONTROL_WIDTH } from './field'
import { staggered } from './motion'
import { SectionEmpty } from './section'

/**
 * The rows of a list in a card, a line between each two and none after the last, as
 * Laper's lists draw them. With no rows it says `empty` where they would start, or, given
 * nothing to say, is not drawn.
 */
export function RowList(props: { ordered?: boolean; empty?: React.ReactNode; children: React.ReactNode }) {
  if (Children.toArray(props.children).length === 0)
    return props.empty ? <SectionEmpty>{props.empty}</SectionEmpty> : null
  const List = props.ordered ? 'ol' : 'ul'
  return <List className="divide-y divide-line">{props.children}</List>
}

/** How a Row lays itself out: by `className`, or, given a control, as a name with the control beside it. */
interface RowLayout {
  className?: string
  /** A control acting on the row, such as a select: beside the row's name at a SettingRow's width, under it on a phone's card. */
  control?: React.ReactNode
  /** The control's width; a text field's unless said. */
  width?: ControlWidth
}

/**
 * A list while its rows load: `rows` of them, each laid out as a Row is (`rowClassName`, a
 * control) and holding the skeletons in `children`, hidden from assistive technology.
 */
export function RowListSkeleton(
  props: Omit<RowLayout, 'className'> & { rows: number; rowClassName?: string; children: React.ReactNode },
) {
  const { rows, rowClassName, control, width, children } = props
  return (
    <ul aria-hidden="true" className="divide-y divide-line">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <Row key={index} index={index} className={rowClassName} control={control} width={width}>
          {children}
        </Row>
      ))}
    </ul>
  )
}

/**
 * What a row of data does, in a list or a table, as Laper's data rows do: it rises into
 * place, and is lit under the pointer or while a control in it has the keyboard.
 */
export const DATA_ROW =
  'rise transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft has-focus-visible:bg-hover-soft'

/** A Row's name and its control: side by side, centred, whenever the card has room for both (@sm, as a SettingRow), stacked on a phone's. */
const CONTROL_ROW = 'flex flex-col gap-2 @sm:flex-row @sm:items-center @sm:justify-between @sm:gap-6'

/**
 * One entry of a RowList: inset as far as the card's header, 12px as Laper's list rows, and
 * rising `index` beats after the first. With a `control`, `children` are its name.
 */
export function Row(props: RowLayout & { index: number; children: React.ReactNode }) {
  const { index, className = '', control, width = 'input', children } = props
  return (
    <li
      style={staggered(index)}
      className={`${DATA_ROW} relative px-6 py-4 text-caption ${control ? CONTROL_ROW : ''} ${className}`}
    >
      {children}
      {control && <div className={`min-w-0 ${CONTROL_WIDTH[width].beside}`}>{control}</div>}
    </li>
  )
}

/** The way into what a row opens: a button whose hit area is stretched over the whole Row, which lights while it has the keyboard. */
export function RowButton(props: { onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={`cursor-default text-left outline-none after:absolute after:inset-0 ${props.className ?? ''}`}
    >
      {props.children}
    </button>
  )
}

/** The way to the page a row stands for: a link whose hit area is stretched over the whole Row or TableRow, which lights while it has the keyboard. */
export function RowLink(props: {
  to: LinkProps['to'] & string
  params?: LinkProps['params']
  search?: LinkProps['search']
  children: React.ReactNode
}) {
  const { children, ...link } = props
  return (
    <Link {...link} className="cursor-default text-left outline-none after:absolute after:inset-0">
      {children}
    </Link>
  )
}

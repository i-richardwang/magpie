import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { CardGridProps, CardLinkProps, CardProps, CardSkeletonProps, Unavailable } from '../contract/card'
import { frame } from '../contract/frame'
import { InTurn, useArrival } from './arrival'
import { Skeleton } from './skeleton'
import { Truncate, TruncateTrigger } from './truncate'

/**
 * Cards side by side, as Laper's script, novel and community lists lay out theirs: a card's
 * width each, as many to a line as fit, 16px apart and 24px from md, centred on a phone and
 * from the start beyond it. It keeps no room round itself: on a page, the page's gutter and foot
 * room hold it. They arrive one after another.
 */
export function CardGrid(props: CardGridProps) {
  return (
    <ul
      aria-label={props['aria-label']}
      className="grid grid-cols-[repeat(auto-fill,var(--container-paper))] justify-center gap-4 md:justify-start md:gap-6"
    >
      <InTurn>{props.children}</InTurn>
    </ul>
  )
}

/** One of the two sheets a card lies on, tilted as Laper's are; fanned further, and lifted, while a card that opens is under the pointer. */
const SHEET =
  'absolute inset-0 rounded-sm border border-line bg-card shadow-sm transition-all duration-(--duration-move) ease-out'

/**
 * The two sheets, each at its tilt; under a card that opens its page (it holds a CardLink),
 * fanned further and lifted while it is under the pointer (Laper's script card, 300ms ease-out).
 */
const SHEETS = [
  '[transform:rotate(-1.5deg)] group-has-[[data-card-link]]/card:group-hover/card:rotate-[-4deg] group-has-[[data-card-link]]/card:group-hover/card:shadow-lg',
  '[transform:rotate(0.8deg)] group-has-[[data-card-link]]/card:group-hover/card:rotate-[3deg] group-has-[[data-card-link]]/card:group-hover/card:shadow-md',
]

/**
 * A card as Laper's script card: a sheet 180px wide (--container-paper) and at least as tall as
 * A4 is to it, on two sheets tilted under it (-1.5° and 0.8°), its binding a dashed rule 24px in
 * from its left edge. Its title (14px semibold, two lines at most), 8px under it the quiet line
 * where Laper's logline stands (12px, four lines at most), each cut where it runs past them and
 * shown whole on demand (Truncate), and at its foot what it holds, in the quiet 12px of Laper's
 * "Edited" line, framed by the sheet (docs/contract.md, Frames); it grows past A4 when what it
 * holds is longer. A card whose title is a CardLink moves as Laper's does under the pointer: it
 * grows to 1.02 (0.98 while pressed, 200ms ease-out, keeping its size for those who ask for less
 * motion) and its sheets fan out and lift; one that opens nothing stays still (D24).
 */
export function Card(props: CardProps) {
  return (
    <CardSheet
      title={<Truncate lines={2}>{props.title}</Truncate>}
      description={
        props.description && (
          <p className="mt-2 text-caption leading-relaxed text-ink-2">
            <Truncate lines={4}>{props.description}</Truncate>
          </p>
        )
      }
    >
      {props.unavailable ? (
        <CardUnavailable {...props.unavailable} />
      ) : (
        props.children && (
          <div {...frame('inset')} className="mt-auto pt-5 text-caption text-ink-2">
            {props.children}
          </div>
        )
      )}
    </CardSheet>
  )
}

function CardSheet(props: {
  hidden?: boolean | undefined
  title: React.ReactNode
  description: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <li
      aria-hidden={props.hidden ? true : undefined}
      style={useArrival()}
      className="rise group/card relative flex min-h-[calc(var(--container-paper)*1.41421)] w-paper flex-col has-[[data-card-link]]:transition-transform has-[[data-card-link]]:duration-(--duration-quick) has-[[data-card-link]]:ease-out has-[[data-card-link]]:motion-safe:hover:scale-[1.02] has-[[data-card-link]]:motion-safe:active:scale-[0.98]"
    >
      <div aria-hidden="true" className={`${SHEET} ${SHEETS[0]}`} />
      <div aria-hidden="true" className={`${SHEET} ${SHEETS[1]}`} />
      {/* Its cut words are shown whole from the whole sheet, which its title's link covers. */}
      <TruncateTrigger wraps>
        <div className="relative flex flex-1 flex-col overflow-hidden rounded-sm border border-line bg-card p-4 pl-8">
          <div aria-hidden="true" className="absolute inset-y-0 left-0 w-6 border-r border-dashed border-line" />
          <h3 className="text-title leading-snug font-semibold">{props.title}</h3>
          {props.description}
          <div className="flex flex-1 flex-col">{props.children}</div>
        </div>
      </TruncateTrigger>
    </li>
  )
}

/**
 * A link as the title of what it opens, a card or a side panel's entry: its words as they are,
 * its hit area the whole of what it is the title of (its nearest positioned ancestor), ringed
 * inside that edge while it has the keyboard (D3).
 */
export const COVERING_LINK =
  'cursor-default outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring'

/**
 * The way to the page a card stands for, as its title (COVERING_LINK), its ring on the card's
 * corners, as Laper's card is a button. The card holding it moves under the pointer
 * (data-card-link).
 */
export function CardLink(props: CardLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: { 'data-card-link': '', ...mergeProps<'a'>({ className: `${COVERING_LINK} after:rounded-sm` }, rest) },
  })
}

/**
 * A card while it is read, as Laper's script card skeleton: its title held by two 16px bars,
 * its quiet line by three 12px ones, and at its foot, over a faint rule, what it holds by its
 * caller's skeletons.
 */
export function CardSkeleton(props: CardSkeletonProps) {
  return (
    <CardSheet
      hidden
      title={
        <span className="flex flex-col gap-2">
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-1/2" />
        </span>
      }
      description={
        <span className="mt-4 flex flex-col gap-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-11/12" />
          <Skeleton className="h-3 w-3/4" />
        </span>
      }
    >
      {props.children && <div className="mt-auto border-t border-line-faint pt-3">{props.children}</div>}
    </CardSheet>
  )
}

/**
 * What a card shows in place of what it cannot: in what is left of the card, centred, a grey
 * line saying what is wrong, and under it the way to where it is put right, over the card's
 * link (D69).
 */
function CardUnavailable({ reason, action }: Unavailable) {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <p className="text-caption text-ink-2">{reason}</p>
      {action}
    </div>
  )
}

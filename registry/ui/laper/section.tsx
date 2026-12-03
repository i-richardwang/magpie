import { useId, useRef } from 'react'

import { useHandFocus } from '../contract/focus'
import type { FrameContent } from '../contract/frame'
import { frame } from '../contract/frame'
import { useLabels } from '../contract/labels'
import type { Retry, SectionContent, SectionEmptyProps, SectionProps } from '../contract/section'
import { SectionOutline, useSectionHeading } from '../contract/section'
import { Button } from './button'

/**
 * The card a tray holds its content in, a framed surface (docs/contract.md, Frames); in a Section
 * inside another frame, no card, only a rule between its title and what it holds.
 */
const CARD = 'not-framed:rounded-2xl not-framed:bg-page not-framed:shadow-card framed:border-t'

/**
 * How a Section's card holds what it is given, and so how its frame holds it: rows edge to edge,
 * a figure inset p-6 (Laper's settings-row rhythm), or a Table, clipped to the card's corners as
 * it scrolls sideways, its first and last columns inset as far as the card's rows and header are.
 */
const SECTION_CONTENT: Record<SectionContent, { frame: FrameContent; className: string }> = {
  rows: { frame: 'rows', className: CARD },
  figure: { frame: 'inset', className: `${CARD} [--frame-inset:--spacing(6)] p-(--frame-inset)` },
  table: {
    frame: 'rows',
    className: `${CARD} overflow-hidden [&_:is(th,td):first-child]:pl-6 [&_:is(th,td):last-child]:pr-6`,
  },
}

/**
 * The one container content is grouped in, on a page or in a dialog, as Laper's settings
 * groups: a tray pressed into what holds it, with a title (12px medium, in ink where it is
 * `danger` too, as Laper's Danger Zone renders), a line under it and its actions (sm buttons
 * and segments, as Laper's are) above a card with the content. The title is a skeleton while
 * it is still to be read, as Laper's settings groups load. Inside another framed surface it is
 * a titled group (D111): no tray and no card, its title and line over a rule and what it holds.
 * Directly in the frame it runs out to the frame's edges, through any padding of it, so its
 * title and rows stand as far in as the frame's own; among a frame's rows it is one of them,
 * ruled by the frame from the row before it (base.css).
 */
export function Section(props: SectionProps) {
  const titleId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const { Heading, inner } = useSectionHeading()
  const content = props.failure ? SECTION_CONTENT.rows : SECTION_CONTENT[props.content ?? 'rows']
  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col not-framed:rounded-2xl not-framed:bg-tray not-framed:p-1 not-framed:shadow-inset on-frame:-mx-(--frame-inset) on-frame:first:-mt-(--frame-inset) on-frame:last:-mb-(--frame-inset)"
    >
      {/*
        Inset as far as the rows of the card, so the title and the content share one edge. A
        title still to be read is a skeleton a step deeper than the tray it lies on; a titled
        group's lies on its frame's card, and is the card's own.
      */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-4 not-framed:[--color-skeleton:var(--color-selected)]">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading ref={heading} id={titleId} className="text-caption font-medium">
            {props.title}
          </Heading>
          {props.description && <p className="text-caption leading-snug text-ink-2">{props.description}</p>}
        </div>
        {props.actions && <div className="flex shrink-0 items-center gap-2">{props.actions}</div>}
      </header>
      {/*
        A container: what is in the card lays itself out by the card's width, not the window's,
        so it fits beside the sidebar, beside a page's list of sub-pages and in a dialog alike.
        It fills the tray, so trays side by side in a grid end on one line.
      */}
      <div {...frame(content.frame)} className={`@container flex-1 ${content.className}`}>
        {props.failure ? (
          <SectionFailure {...props.failure} heading={heading} />
        ) : (
          <SectionOutline value={inner}>{props.children}</SectionOutline>
        )}
      </div>
    </section>
  )
}

/**
 * What a card shows in place of what it does not have: one grey line where it would start, as
 * Laper's settings cards say it (Billing's "No invoices"). A panel or a list standing on its
 * own with nothing in it is an Empty, Laper's other pattern (EmptyState).
 */
export function SectionEmpty({ children }: SectionEmptyProps) {
  return <p className="px-6 py-8 text-caption text-ink-2">{children}</p>
}

/**
 * What a card shows when what it holds could not be read, where it would start and as tall as
 * a SectionEmpty: that it could not be read, in grey, and at the line's end the one way to put
 * it right, a small ghost button as Laper's Refresh is. Why it failed (a database's or a
 * network's words) is nothing the viewer can act on, so it is not shown. Once it is read, the
 * button goes, and where it held the focus the section's title takes it.
 */
function SectionFailure({
  onRetry,
  retrying,
  heading,
}: Retry & { heading: React.RefObject<HTMLHeadingElement | null> }) {
  const labels = useLabels()
  const retry = useHandFocus(heading)
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-6.5">
      <p className="text-caption text-ink-2">{labels.readFailed}</p>
      <Button ref={retry} variant="ghost" size="sm" loading={retrying} onClick={onRetry}>
        {labels.retry}
      </Button>
    </div>
  )
}

import { useLabels } from '../contract/labels'
import { Button } from './button'

/** The card a tray holds its content in. */
export const CARD = 'rounded-2xl bg-page shadow-card'

/** How a Section's card holds what it is given: rows edge to edge, a figure inset p-6 (Laper's settings-row rhythm), or a Table, clipped to the card's corners as it scrolls sideways. */
const SECTION_CONTENT = { rows: CARD, figure: `${CARD} p-6`, table: `${CARD} overflow-hidden` }

/**
 * The one container content is grouped in, on a page or in a dialog: a tray pressed
 * into what holds it, with a title and its actions above a card with the content.
 */
export function Section(props: {
  /** What the group is; a skeleton while that is still to be read, as Laper's settings groups load. */
  title: React.ReactNode
  /** A line under the title on what the card holds now, as Laper's settings groups have. */
  description?: React.ReactNode | undefined
  /** Controls that act on the whole section, set against the title: sm (28px) buttons and segments, as Laper's are. */
  action?: React.ReactNode | undefined
  /** danger for what cannot be undone, titled in red as Laper's Danger Zone is meant to be (its text-error renders black, D5). */
  tone?: 'danger' | undefined
  /** What the card holds: rows (RowList) unless said, a figure or a chart, or a Table. */
  content?: keyof typeof SECTION_CONTENT | undefined
  /** What the card holds could not be read: the card says so in place of it, with the way to read it again. */
  failure?: Retry | undefined
  children?: React.ReactNode | undefined
}) {
  return (
    <section className="flex flex-col rounded-2xl bg-tray p-1 shadow-inset">
      {/* Inset as far as the rows of the card, so the title and the content share one edge. */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className={`text-caption font-medium ${props.tone === 'danger' ? 'text-ink-danger' : ''}`}>
            {props.title}
          </h2>
          {props.description && <p className="text-caption leading-snug text-ink-2">{props.description}</p>}
        </div>
        {props.action && <div className="flex shrink-0 items-center gap-2">{props.action}</div>}
      </header>
      {/*
        A container: what is in the card lays itself out by the card's width, not the window's,
        so it fits beside the sidebar, beside a page's list of sub-pages and in a dialog alike.
        It fills the tray, so trays side by side in a grid end on one line.
      */}
      <div className={`@container flex-1 ${props.failure ? CARD : SECTION_CONTENT[props.content ?? 'rows']}`}>
        {props.failure ? <SectionFailure {...props.failure} /> : props.children}
      </div>
    </section>
  )
}

/**
 * What a card shows in place of what it does not have: one grey line where it would start, as
 * Laper's settings cards say it (Billing's "No invoices"). A panel or a list standing on its
 * own with nothing in it is an Empty, Laper's other pattern (EmptyState).
 */
export function SectionEmpty({ children }: { children: React.ReactNode }) {
  return <p className="px-6 py-8 text-caption text-ink-2">{children}</p>
}

/** How what could not be read is read again: `onRetry` asks once more, and `retrying` is while it is on its way. */
export interface Retry {
  onRetry: () => void
  retrying: boolean
}

/**
 * What a card shows when what it holds could not be read, where it would start and as tall as
 * a SectionEmpty: that it could not be read, in grey, and at the line's end the one way to put
 * it right, a small ghost button as Laper's Refresh is. Why it failed (a database's or a
 * network's words) is nothing the viewer can act on, so it is not shown.
 */
function SectionFailure({ onRetry, retrying }: Retry) {
  const labels = useLabels()
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-6.5">
      <p className="text-caption text-ink-2">{labels.readFailed}</p>
      <Button variant="ghost" size="sm" loading={retrying} onClick={onRetry}>
        {labels.retry}
      </Button>
    </div>
  )
}

// The ticket, drawn by styles/laper2/parts/ticket.css: Laper's perforated paper a sidebar and a
// side panel stand on. Its head holds a band of 36px (`TICKET_BAND`) with an etched title
// (`TICKET_TITLE`) and its tools (`TICKET_TOOL`); the perforation (`TicketTear`) parts it from
// its lower part (`TICKET_LOWER`), which holds the rest. The perforation's middle stands 47px
// under the ticket's top, level with a page header's rule on the card beside it.

/** The ticket: the face, its grain and its hairlines, and the plaque shadow what sits on it takes. */
export const TICKET = 'laper2-ticket'

/** Its head, over the perforation: 5px over the band and 12px in at its sides. */
export const TICKET_HEAD = 'laper2-ticket-head'

/** The head's band, 36px: what is etched into it at its start, its tools at its end. */
export const TICKET_BAND = 'laper2-ticket-band'

/** The title etched into the band: 13px at 600 in the etch's ink, its groove and lip under it. */
export const TICKET_TITLE = 'laper2-ticket-title'

/** Its lower part, under the perforation, holding the rest as a column. */
export const TICKET_LOWER = 'laper2-ticket-lower'

/** A square tool in the band, Laper's ticket tool: 26px, its 15px glyph in the rail's grey. */
export const TICKET_TOOL = 'laper2-ticket-tool'

/** The perforation between the head and the lower part: the face notched at both sides, a dashed line between the notches. */
export function TicketTear() {
  return (
    <div aria-hidden="true" className="laper2-ticket-tear">
      <span className="laper2-ticket-tear-fill" />
      <span className="laper2-ticket-tear-dash" />
      <svg
        aria-hidden="true"
        viewBox="0 0 6 10"
        fill="none"
        className="laper2-ticket-tear-arc laper2-ticket-tear-arc-start"
      >
        <path d="M 0.5 0 A 5 5 0 0 1 0.5 10" stroke="currentColor" strokeWidth="1" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 6 10"
        fill="none"
        className="laper2-ticket-tear-arc laper2-ticket-tear-arc-end"
      >
        <path d="M 5.5 0 A 5 5 0 0 0 5.5 10" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  )
}

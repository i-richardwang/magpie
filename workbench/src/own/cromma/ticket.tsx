import { Bot, GitFork, Terminal, Zap } from 'lucide-react'

import { Ticket, TicketFigures, TicketLink, TicketPiece } from '../../../../registry/ui/cromma/ticket'
import { Case } from '../../demo'

export const title = 'Ticket'

const RUN = [
  { label: 'Agents', icon: <Bot />, value: '0' },
  { label: 'Tokens', icon: <Zap />, value: '90' },
  { label: 'Branches', icon: <GitFork />, value: '2' },
]

const COLORS = [
  { name: 'Weekly numbers', color: undefined },
  { name: 'Churn by plan', color: '#3a75bf' },
  { name: 'Hiring funnel', color: '#2f8a4c' },
  { name: 'Pipeline health', color: '#9a4a94' },
]

export default function TicketDemo() {
  return (
    <>
      <Case
        title="A session"
        note="Torn paper under a striped band, as wide as what holds it: the tile's icon, the name and a short figure on the band, then a piece of figures and a piece of the caller's."
        layout="stack"
      >
        <div className="w-60 max-w-full">
          <Ticket
            title={<TicketLink href="#/ticket">Tidy the billing table</TicketLink>}
            icon={<Terminal />}
            figure="01"
          >
            <TicketFigures figures={RUN} />
            <TicketPiece>Sent back at 14:02</TicketPiece>
          </Ticket>
        </div>
      </Case>
      <Case
        title="In a colour of its own"
        note="Both stripes are drawn from the colour given, a step deeper on a dark page, and the icon takes it."
        layout="wide"
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
          {COLORS.map(({ name, color }, index) => (
            <Ticket key={name} title={name} icon={<Terminal />} figure={`0${index + 1}`} color={color}>
              <TicketFigures figures={RUN} />
            </Ticket>
          ))}
        </div>
      </Case>
      <Case
        title="A long name, and a band alone"
        note="The name is cut before the figure and shown whole from the ticket; with nothing under it, the band stands on one piece."
        layout="stack"
      >
        <div className="w-60 max-w-full">
          <Ticket title="Tidy the billing table and tell me what changed since the last release" figure="128">
            <TicketFigures figures={[...RUN.slice(0, 2), { label: 'Lines', icon: <GitFork />, value: '1,204,880' }]} />
          </Ticket>
        </div>
        <div className="w-60 max-w-full">
          <Ticket title="Weekly numbers" />
        </div>
      </Case>
    </>
  )
}

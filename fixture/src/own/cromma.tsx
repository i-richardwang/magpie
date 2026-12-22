import { useState } from 'react'

import { Page, Section } from '../components/ui'
import { Button } from '../components/ui/cromma/button'
import { Segmented } from '../components/ui/cromma/segmented'
import { Select } from '../components/ui/cromma/select'
import { Ticket, TicketFigures, TicketLink, TicketPiece } from '../components/ui/cromma/ticket'
import { Toggle, ToggleGroup } from '../components/ui/cromma/toggle-group'

// What only cromma has. Nothing shows it; it is here to be type-checked with cromma.

const VIEWS = [
  { value: 'board', label: 'Board' },
  { value: 'list', label: 'List' },
]

const ORDERS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'replies', label: 'Most replies' },
]

/** A board's own controls: the pill in its head, its quiet Select, its chips and its small Segmented. */
export function Board() {
  const [view, setView] = useState('board')
  const [order, setOrder] = useState('newest')
  const [kinds, setKinds] = useState<string[]>([])
  return (
    <Page
      title="Suggestions"
      actions={
        <Button size="pill" icon={<svg />} iconPosition="end">
          Propose
        </Button>
      }
    >
      <Section title="What people asked for">
        <ToggleGroup aria-label="Kind" value={kinds} onValueChange={setKinds} multiple variant="chips">
          <Toggle value="bug" label="Bug" />
          <Toggle value="idea" label="Idea" />
        </ToggleGroup>
        <Select aria-label="Order" variant="quiet" options={ORDERS} value={order} onValueChange={setOrder} />
        <Segmented aria-label="View" size="sm" options={VIEWS} value={view} onValueChange={setView} />
      </Section>
    </Page>
  )
}

/** A session's ticket: the way into it, its place in the list, its figures and what came of it. */
export function Session() {
  return (
    <Ticket title={<TicketLink href="#session">Tidy the billing table</TicketLink>} figure="01" color="#3b74c4">
      <TicketFigures figures={[{ label: 'Agents', icon: <svg />, value: 2 }]} />
      <TicketPiece>Sent back at 14:02</TicketPiece>
    </Ticket>
  )
}

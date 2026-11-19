import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Radio'
export const group = 'Choices'

const FORMATS = [
  { value: 'pdf', label: 'PDF' },
  { value: 'sheet', label: 'Spreadsheet' },
  { value: 'link', label: 'A link to the page' },
]

export default function RadioDemo({ ui }: { ui: Style }) {
  const [format, setFormat] = useState('pdf')
  const [period, setPeriod] = useState('')
  const [rating, setRating] = useState('3')
  return (
    <>
      <Case title="A group in a field" note="One stop for Tab; the arrow keys move and choose." layout="stack">
        <ui.Field label="Format" hint="How readers receive the report.">
          <ui.RadioGroup value={format} onValueChange={setFormat} className="grid gap-2">
            {FORMATS.map((each) => (
              <ui.Radio key={each.value} value={each.value}>
                {each.label}
              </ui.Radio>
            ))}
          </ui.RadioGroup>
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {format}</p>
      </Case>
      <Case title="In a row, named by aria-label, holding its own choice">
        <ui.RadioGroup aria-label="Period" defaultValue="week" className="flex gap-4">
          <ui.Radio value="week">Week</ui.Radio>
          <ui.Radio value="month">Month</ui.Radio>
          <ui.Radio value="quarter">Quarter</ui.Radio>
        </ui.RadioGroup>
      </Case>
      <Case title="Nothing chosen yet" layout="stack">
        <ui.Field label="Send on">
          <ui.RadioGroup value={period} onValueChange={setPeriod} className="flex gap-4">
            <ui.Radio value="monday">Monday</ui.Radio>
            <ui.Radio value="friday">Friday</ui.Radio>
          </ui.RadioGroup>
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {period || 'nothing'}</p>
      </Case>
      <Case title="Disabled: one option, and the whole group" layout="stack">
        <ui.RadioGroup aria-label="Format" defaultValue="pdf" className="flex gap-4">
          <ui.Radio value="pdf">PDF</ui.Radio>
          <ui.Radio value="sheet">Spreadsheet</ui.Radio>
          <ui.Radio value="slides" disabled>
            Slides
          </ui.Radio>
        </ui.RadioGroup>
        <ui.RadioGroup aria-label="Format" defaultValue="sheet" disabled className="flex gap-4">
          <ui.Radio value="pdf">PDF</ui.Radio>
          <ui.Radio value="sheet">Spreadsheet</ui.Radio>
        </ui.RadioGroup>
      </Case>
      <Case title="Circles alone, each named by aria-label" layout="stack">
        <ui.RadioGroup
          aria-label="How useful was this report"
          value={rating}
          onValueChange={setRating}
          className="flex gap-3"
        >
          {['1', '2', '3', '4', '5'].map((score) => (
            <ui.Radio key={score} value={score} aria-label={`${score} of 5`} />
          ))}
        </ui.RadioGroup>
        <p className="text-caption text-ink-2">Value: {rating} of 5</p>
      </Case>
      <Case title="Invalid" layout="stack">
        <ui.Field label="Format" error="Spreadsheets cannot be sent outside the company.">
          <ui.RadioGroup defaultValue="sheet" className="flex gap-4">
            <ui.Radio value="pdf">PDF</ui.Radio>
            <ui.Radio value="sheet">Spreadsheet</ui.Radio>
          </ui.RadioGroup>
        </ui.Field>
      </Case>
      <Case title="A long label" note="How a style fits words longer than its place.">
        <ui.RadioGroup aria-label="Who can read it" defaultValue="team" className="grid max-w-xs gap-2">
          <ui.Radio value="me">Only me</ui.Radio>
          <ui.Radio value="team">
            Everyone on the teams the report mentions, and anyone they share it with inside the company
          </ui.Radio>
        </ui.RadioGroup>
      </Case>
    </>
  )
}

import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Input'
export const group = 'Forms'

export default function InputDemo({ ui }: { ui: Style }) {
  const [name, setName] = useState('Weekly numbers')
  const [email, setEmail] = useState('')
  const emailError = email !== '' && !email.includes('@') && 'An address has an @ in it.'
  return (
    <>
      <Case title="Empty, with a placeholder, and filled" layout="stack">
        <ui.Field label="Report name">
          <ui.Input className="max-w-64" placeholder="Weekly numbers" />
        </ui.Field>
        <ui.Field label="Report name" hint="As it is shown on a report.">
          <ui.Input className="max-w-64" value={name} onValueChange={setName} />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: “{name}”</p>
      </Case>
      <Case title="Named by aria-label alone">
        <ui.Input aria-label="Search reports" type="search" placeholder="Search reports" className="w-64" />
      </Case>
      <Case title="Disabled and read-only" layout="stack">
        <ui.Field label="Owner" disabled>
          <ui.Input className="max-w-64" defaultValue="Ada Lin" />
        </ui.Field>
        <ui.Field label="Report number" hint="Given when the report is made.">
          <ui.Input className="max-w-64" defaultValue="R-0412" readOnly />
        </ui.Field>
      </Case>
      <Case
        title="Invalid"
        note="The error stands while the address has no @ in it; empty it to clear it."
        layout="stack"
      >
        <ui.Field label="Send a copy to" hint="One address." error={emailError}>
          <ui.Input
            className="max-w-64"
            type="email"
            placeholder="ada.lin@example.com"
            value={email}
            onValueChange={setEmail}
          />
        </ui.Field>
        <ui.Field label="Report name" error="A report with this name already exists.">
          <ui.Input className="max-w-64" defaultValue="Monthly review" />
        </ui.Field>
      </Case>
      <Case
        title="Long content and a long placeholder in a narrow input"
        note="The text scrolls inside the input, and the placeholder is cut with an ellipsis at its end, whether or not the input has the focus; neither widens it."
      >
        <ui.Input
          aria-label="Report name"
          className="w-48"
          defaultValue="Quarterly revenue by region, team and product line, with forecasts for the next two quarters"
        />
        <ui.Input
          aria-label="Report subtitle"
          className="w-48"
          placeholder="What readers should know before they open the report"
        />
      </Case>
      <Case title="Given no width, in a column" note="As wide as the column, however long what it holds.">
        <div className="grid w-40 gap-2">
          <ui.Input aria-label="Owner" defaultValue="Maximiliana Oyelaran-Featherstonehaugh" />
          <p className="text-caption text-ink-2">The column is 160px wide.</p>
        </div>
      </Case>
    </>
  )
}

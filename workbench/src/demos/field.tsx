import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Field'
export const group = 'Forms'

export default function FieldDemo({ ui }: { ui: Style }) {
  const [name, setName] = useState('')
  const [team, setTeam] = useState<string | null>(null)
  return (
    <>
      <Case title="A label, and a label with a hint" layout="stack">
        <ui.Field label="Report name">
          <ui.Input className="max-w-64" />
        </ui.Field>
        <ui.Field label="Report name" hint="As it is shown on a report.">
          <ui.Input className="max-w-64" />
        </ui.Field>
      </Case>
      <Case
        title="An error given by the caller"
        note="Type a name and the error goes; empty the field and it comes back."
        layout="stack"
      >
        <ui.Field
          label="Report name"
          hint="As it is shown on a report."
          error={name === '' && 'A report needs a name.'}
        >
          <ui.Input className="max-w-64" value={name} onValueChange={setName} />
        </ui.Field>
        <ui.Field label="Team" error={team === null && 'Choose the team the report is for.'}>
          <ui.Select
            className="max-w-64"
            placeholder="Choose a team"
            value={team}
            onValueChange={setTeam}
            options={[
              { value: 'design', label: 'Design' },
              { value: 'sales', label: 'Sales' },
            ]}
          />
        </ui.Field>
      </Case>
      <Case
        title="Checked by the field itself"
        note="Checked as the control is left, by validate and by the browser's constraints; the error goes as soon as the value is put right."
        layout="stack"
      >
        <ui.Field
          label="Report number"
          hint="R- and four digits."
          validate={(value) => (typeof value === 'string' && /^R-\d{4}$/.test(value) ? null : 'Write it as R-0000.')}
        >
          <ui.Input className="max-w-64" placeholder="R-0000" />
        </ui.Field>
        <ui.Field label="Reply to" hint="An email address.">
          <ui.Input className="max-w-64" type="email" required />
        </ui.Field>
      </Case>
      <Case title="Disabled" note="A disabled field disables its control." layout="stack">
        <ui.Field label="Owner" hint="Only the owner can change it." disabled>
          <ui.Input className="max-w-64" defaultValue="Sam Reyes" />
        </ui.Field>
      </Case>
      <Case
        title="Around each kind of control"
        note="A press on a label focuses its control and does nothing else: the switch does not flip, the select does not open."
        layout="stack"
      >
        <ui.Field label="Copies">
          <ui.NumberField className="max-w-64" defaultValue={1} min={1} max={9} />
        </ui.Field>
        <ui.Field label="Note">
          <ui.Textarea className="max-w-64" rows={3} />
        </ui.Field>
        <ui.Field label="Send weekly" hint="Every Monday morning.">
          <ui.Switch />
        </ui.Field>
        <ui.Field label="Include drafts">
          <ui.Checkbox />
        </ui.Field>
        <ui.Field label="Team">
          <ui.Select
            className="max-w-64"
            placeholder="Choose a team"
            options={[
              { value: 'design', label: 'Design' },
              { value: 'sales', label: 'Sales' },
            ]}
          />
        </ui.Field>
        <ui.Field label="Format">
          <ui.RadioGroup defaultValue="pdf" className="flex gap-4">
            <ui.Radio value="pdf">PDF</ui.Radio>
            <ui.Radio value="sheet">Spreadsheet</ui.Radio>
          </ui.RadioGroup>
        </ui.Field>
      </Case>
      <Case title="A long label, hint and error wrap" layout="stack">
        <ui.Field
          className="max-w-64"
          label="The address every finished report for the Design and Sales teams is sent to"
          hint="Reports are sent from reports@example.com, so add that address to your contacts or they may be filtered out."
          error="This address bounced the last three reports sent to it, so sending to it has been paused."
        >
          <ui.Input defaultValue="design-and-sales@example.com" />
        </ui.Field>
      </Case>
    </>
  )
}

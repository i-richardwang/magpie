import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Textarea'
export const group = 'Forms'

const LIMIT = 140

export default function TextareaDemo({ ui }: { ui: Style }) {
  const [note, setNote] = useState('')
  return (
    <>
      <Case title="Empty with a placeholder, and filled" layout="stack">
        <ui.Field label="Note" hint="Shown under the report's title.">
          <ui.Textarea className="max-w-md" rows={3} placeholder="What readers should know first" />
        </ui.Field>
        <ui.Field label="Summary">
          <ui.Textarea
            className="max-w-md"
            rows={3}
            defaultValue={'Sales rose in every region.\nDesign shipped the new report layout.'}
          />
        </ui.Field>
      </Case>
      <Case title="Rows" note="How many lines tall it is drawn: none given, 1, 2, 4 and 8.">
        <ui.Textarea aria-label="No rows given" className="w-56" />
        <ui.Textarea aria-label="One row" className="w-56" rows={1} />
        <ui.Textarea aria-label="Two rows" className="w-56" rows={2} />
        <ui.Textarea aria-label="Four rows" className="w-56" rows={4} />
        <ui.Textarea aria-label="Eight rows" className="w-56" rows={8} />
      </Case>
      <Case title="Named by aria-label alone">
        <ui.Textarea aria-label="Comment for Kim Osei" className="w-80" rows={2} placeholder="Leave a comment" />
      </Case>
      <Case title="Disabled and read-only" layout="stack">
        <ui.Field label="Note" disabled>
          <ui.Textarea className="max-w-md" rows={2} defaultValue="Sent to Design every Monday." />
        </ui.Field>
        <ui.Field label="Sent text">
          <ui.Textarea className="max-w-md" rows={2} readOnly defaultValue="This report was sent on Monday." />
        </ui.Field>
      </Case>
      <Case title="Invalid" note={`The error stands once the note runs past ${LIMIT} characters.`} layout="stack">
        <ui.Field
          label="Note"
          hint={`At most ${LIMIT} characters.`}
          error={note.length > LIMIT && `${note.length - LIMIT} characters too many.`}
        >
          <ui.Textarea className="max-w-md" rows={3} value={note} onValueChange={setNote} />
        </ui.Field>
        <p className="text-caption text-ink-2">
          {note.length} of {LIMIT} characters
        </p>
      </Case>
      <Case title="More than it shows" note="Long lines wrap; more lines than its rows scroll inside it.">
        <ui.Textarea
          aria-label="Report notes"
          className="w-80"
          rows={3}
          defaultValue={
            'Revenue for the quarter came in above the forecast in every region except the north, where two large accounts moved their renewals into the next quarter.\nAda Lin owns the follow-up.\nSam Reyes will check the figures.\nKim Osei sends it on Friday.'
          }
        />
      </Case>
    </>
  )
}

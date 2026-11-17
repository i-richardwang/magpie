import { useState } from 'react'

import type { SheetSide } from '../../../registry/ui/contract/sheet'
import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Sheet'
export const group = 'Overlays'

/** Stands in for a request to a server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const SENT = Array.from({ length: 24 }, (_, week) => ({
  week: week + 1,
  to: ['Design', 'Sales', 'Support'][week % 3],
  by: ['Ada Lin', 'Sam Reyes', 'Kim Osei'][week % 3],
}))

function Detail({ ui, side }: { ui: Style; side: SheetSide }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>{side === 'right' ? 'Open on the right' : 'Open on the left'}</ui.Button>
      <ui.Sheet
        side={side}
        title="Weekly sales"
        description="Sent every Monday to the Sales team."
        open={open}
        onOpenChange={setOpen}
      >
        <ui.SheetBody>
          <p>It counts every order closed in the week before, by region and by person.</p>
          <p className="text-ink-2">Sam Reyes looks after it.</p>
        </ui.SheetBody>
        <ui.SheetFooter>
          <ui.Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </ui.Button>
        </ui.SheetFooter>
      </ui.Sheet>
    </>
  )
}

function History({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>Sending history</ui.Button>
      <ui.Sheet
        title="Sending history"
        description="Every copy sent this half year."
        open={open}
        onOpenChange={setOpen}
      >
        <ui.SheetBody>
          {SENT.map((copy) => (
            <div key={copy.week} className="grid gap-0.5 border-b border-line pb-3">
              <p className="font-medium text-ink">Week {copy.week}</p>
              <p className="text-caption text-ink-2">
                Sent to {copy.to} by {copy.by}
              </p>
            </div>
          ))}
        </ui.SheetBody>
        <ui.SheetFooter>
          <ui.Button onClick={() => setOpen(false)}>Close</ui.Button>
        </ui.SheetFooter>
      </ui.Sheet>
    </>
  )
}

function NewReport({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [owner, setOwner] = useState('Ada Lin')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Give the report a name.')
      return
    }
    setSaving(true)
    await wait(1500)
    setSaving(false)
    setOpen(false)
  }

  return (
    <>
      <ui.Button variant="primary" onClick={() => setOpen(true)}>
        New report
      </ui.Button>
      <ui.Sheet
        title="New report"
        open={open}
        onOpenChange={setOpen}
        busy={saving}
        disablePointerDismissal
        onClosed={() => {
          setName('')
          setError('')
        }}
      >
        <ui.SheetBody>
          <form id="new-report" noValidate onSubmit={create} className="grid gap-4">
            <ui.Field label="Name" error={error}>
              <ui.Input
                value={name}
                onValueChange={(value) => {
                  setName(value)
                  setError('')
                }}
              />
            </ui.Field>
            <ui.Field label="Owner" hint="Who answers questions about it.">
              <ui.Input value={owner} onValueChange={setOwner} />
            </ui.Field>
          </form>
        </ui.SheetBody>
        <ui.SheetFooter>
          <ui.Button disabled={saving} onClick={() => setOpen(false)}>
            Cancel
          </ui.Button>
          <ui.Button variant="primary" type="submit" form="new-report" loading={saving}>
            Create
          </ui.Button>
        </ui.SheetFooter>
      </ui.Sheet>
    </>
  )
}

export default function SheetDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="From either edge"
        note="Escape, the close button, a press outside and a swipe or drag towards its edge close it; focus returns to the button."
      >
        <Detail ui={ui} side="right" />
        <Detail ui={ui} side="left" />
      </Case>
      <Case title="Long" note="The body scrolls; the title and the foot stay in view.">
        <History ui={ui} />
      </Case>
      <Case
        title="A form"
        note="A press outside does not close it, so what was typed is not lost; Escape, the close button and a swipe do. Create shows its work for a moment, then closes, and nothing closes it meanwhile, a swipe included; what was typed is cleared once it has slid out. Leave the name empty to see the error."
      >
        <NewReport ui={ui} />
      </Case>
    </>
  )
}

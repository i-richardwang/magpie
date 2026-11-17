import { useState } from 'react'

import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Dialog'
export const group = 'Overlays'

/** Stands in for a request to a server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const SECTIONS = [
  'Who receives it',
  'When it is sent',
  'What it counts',
  'Where the figures come from',
  'How it is grouped',
  'What is left out',
  'Who can change it',
  'How long it is kept',
]

function Short({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>About this report</ui.Button>
      <ui.Dialog
        title="Weekly sales"
        description="Sent every Monday to the Sales team."
        open={open}
        onOpenChange={setOpen}
      >
        <ui.DialogBody>
          <p>It counts every order closed in the week before, by region and by person.</p>
        </ui.DialogBody>
      </ui.Dialog>
    </>
  )
}

function Long({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>How it is made</ui.Button>
      <ui.Dialog title="How the weekly report is made" open={open} onOpenChange={setOpen}>
        <ui.DialogBody>
          {SECTIONS.map((section) => (
            <div key={section} className="grid gap-1">
              <h3 className="font-medium text-ink">{section}</h3>
              <p className="text-ink-2">
                Kim Osei looks after this part. It is checked each Friday against the figures the Design and Sales teams
                keep, and anything that does not match is held back until it is explained, so what is sent on Monday is
                what both teams agree on.
              </p>
            </div>
          ))}
        </ui.DialogBody>
        <ui.DialogFooter>
          <ui.Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </ui.Button>
        </ui.DialogFooter>
      </ui.Dialog>
    </>
  )
}

function Rename({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Weekly sales')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function save(event: React.FormEvent<HTMLFormElement>) {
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
      <ui.Button onClick={() => setOpen(true)}>Rename</ui.Button>
      <ui.Dialog
        title="Rename the report"
        open={open}
        onOpenChange={setOpen}
        onClosed={() => setError('')}
        busy={saving}
      >
        <ui.DialogBody>
          <form id="rename-report" noValidate onSubmit={save} className="grid gap-4">
            <ui.Field label="Name" hint="Shown at the top of every copy sent." error={error}>
              <ui.Input
                value={name}
                onValueChange={(value) => {
                  setName(value)
                  setError('')
                }}
              />
            </ui.Field>
          </form>
        </ui.DialogBody>
        <ui.DialogFooter>
          <ui.Button disabled={saving} onClick={() => setOpen(false)}>
            Cancel
          </ui.Button>
          <ui.Button variant="primary" type="submit" form="rename-report" loading={saving}>
            Rename
          </ui.Button>
        </ui.DialogFooter>
      </ui.Dialog>
    </>
  )
}

function Wide({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>Compare teams</ui.Button>
      <ui.Dialog
        title="Design and Sales, this quarter"
        size="lg"
        disablePointerDismissal
        open={open}
        onOpenChange={setOpen}
      >
        <ui.DialogBody>
          <div className="grid grid-cols-2 gap-6">
            <div className="grid gap-1">
              <h3 className="font-medium text-ink">Design</h3>
              <p className="text-ink-2">14 reports sent, 2 held back. Ada Lin reviews them.</p>
            </div>
            <div className="grid gap-1">
              <h3 className="font-medium text-ink">Sales</h3>
              <p className="text-ink-2">31 reports sent, none held back. Sam Reyes reviews them.</p>
            </div>
          </div>
        </ui.DialogBody>
      </ui.Dialog>
    </>
  )
}

function Confirm({ ui, danger }: { ui: Style; danger?: boolean }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    await wait(1500)
    setBusy(false)
    setOpen(false)
  }

  return (
    <>
      <ui.Button variant={danger ? 'danger' : 'secondary'} onClick={() => setOpen(true)}>
        {danger ? 'Delete report' : 'Send now'}
      </ui.Button>
      <ui.ConfirmDialog
        title={danger ? 'Delete “Weekly sales”?' : 'Send “Weekly sales” now?'}
        description={
          danger
            ? 'It and every copy sent are gone for good.'
            : 'It goes to the 12 people on the Sales team, ahead of Monday.'
        }
        confirmLabel={danger ? 'Delete report' : 'Send now'}
        variant={danger ? 'danger' : 'primary'}
        open={open}
        onOpenChange={setOpen}
        busy={busy}
        onConfirm={confirm}
      />
    </>
  )
}

export default function DialogDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Short"
        note="Escape, the close button and a press outside close it; focus moves into it and returns to the button."
      >
        <Short ui={ui} />
      </Case>
      <Case title="Long, with a foot" note="The body scrolls; the title and the foot stay in view.">
        <Long ui={ui} />
      </Case>
      <Case
        title="A form"
        note="Rename shows its work for a moment, then closes; while it works, nothing closes the dialog. Empty the name to see the error."
      >
        <Rename ui={ui} />
      </Case>
      <Case
        title="Wide, kept open on a press outside"
        note="A press outside does nothing (a style may show it was refused); Escape and the close button still close it."
      >
        <Wide ui={ui} />
      </Case>
      <Case
        title="Confirm"
        note="Cancel has the focus as it opens, and Escape answers as Cancel does; a press outside never answers it, and there is no close button. The action takes a moment, during which nothing answers it."
      >
        <Confirm ui={ui} />
        <Confirm ui={ui} danger />
      </Case>
    </>
  )
}

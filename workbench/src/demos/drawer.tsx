import { useState } from 'react'

import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Drawer'
export const group = 'Overlays'

/** Stands in for a request to a server. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const ITEMS = Array.from({ length: 24 }, (_, line) => ({
  line: line + 1,
  name: ['Notebook', 'Pencil case', 'Desk lamp', 'Monitor stand'][line % 4],
  count: (line % 3) + 1,
}))

function Detail({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>Order details</ui.Button>
      <ui.Drawer title="Order 1042" description="Placed on Monday by Ada Lin." open={open} onOpenChange={setOpen}>
        <ui.DrawerBody>
          <p>Two items, to be sent to the Design team on Thursday.</p>
          <p className="text-ink-2">Paid by card.</p>
        </ui.DrawerBody>
        <ui.DrawerFooter>
          <ui.Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </ui.Button>
        </ui.DrawerFooter>
      </ui.Drawer>
    </>
  )
}

function Basket({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>Everything ordered</ui.Button>
      <ui.Drawer
        title="Everything ordered"
        description="Every line of this month's orders."
        open={open}
        onOpenChange={setOpen}
      >
        <ui.DrawerBody>
          {ITEMS.map((item) => (
            <div key={item.line} className="grid gap-0.5 border-b border-line pb-3">
              <p className="font-medium text-ink">
                Line {item.line}: {item.name}
              </p>
              <p className="text-caption text-ink-2">{item.count} ordered</p>
            </div>
          ))}
        </ui.DrawerBody>
        <ui.DrawerFooter>
          <ui.Button onClick={() => setOpen(false)}>Close</ui.Button>
        </ui.DrawerFooter>
      </ui.Drawer>
    </>
  )
}

function NewOrder({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  const [item, setItem] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function place(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!item.trim()) {
      setError('Say what to order.')
      return
    }
    setSending(true)
    await wait(1500)
    setSending(false)
    setOpen(false)
  }

  return (
    <>
      <ui.Button variant="primary" onClick={() => setOpen(true)}>
        New order
      </ui.Button>
      <ui.Drawer
        title="New order"
        open={open}
        onOpenChange={setOpen}
        busy={sending}
        disablePointerDismissal
        onClosed={() => {
          setItem('')
          setNote('')
          setError('')
        }}
      >
        <ui.DrawerBody>
          <form id="new-order" noValidate onSubmit={place} className="grid gap-4">
            <ui.Field label="Item" error={error}>
              <ui.Input
                value={item}
                onValueChange={(value) => {
                  setItem(value)
                  setError('')
                }}
              />
            </ui.Field>
            <ui.Field label="Note" hint="Anything the sender should know.">
              <ui.Textarea value={note} onValueChange={setNote} rows={3} />
            </ui.Field>
          </form>
        </ui.DrawerBody>
        <ui.DrawerFooter>
          <ui.Button disabled={sending} onClick={() => setOpen(false)}>
            Cancel
          </ui.Button>
          <ui.Button variant="primary" type="submit" form="new-order" loading={sending}>
            Place order
          </ui.Button>
        </ui.DrawerFooter>
      </ui.Drawer>
    </>
  )
}

export default function DrawerDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="A short detail"
        note="It rises from the bottom as tall as what it holds. Escape, the close button, a press above it and a swipe or drag down close it; focus returns to the button."
      >
        <Detail ui={ui} />
      </Case>
      <Case
        title="Long"
        note="It rises until the top of the screen is still in view, then its body scrolls; the title and the foot stay. A swipe down in the body scrolls it back to the top first, then moves the drawer."
      >
        <Basket ui={ui} />
      </Case>
      <Case
        title="A form"
        note="A press above it does not close it, so what was typed is not lost; Escape, the close button and a swipe do. Place order shows its work for a moment, then closes, and nothing closes it meanwhile, a swipe included; what was typed is cleared once it has gone down. Leave the item empty to see the error."
      >
        <NewOrder ui={ui} />
      </Case>
    </>
  )
}

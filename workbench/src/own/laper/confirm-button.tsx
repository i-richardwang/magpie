import { useState } from 'react'

import { ConfirmButton } from '../../../../registry/ui/laper/confirm-button'
import { Case, Trash } from '../../demo'

export const title = 'Confirm button'

function Deleting() {
  const [deleted, setDeleted] = useState(0)
  return (
    <>
      <ConfirmButton
        icon={<Trash />}
        label="Delete"
        confirmLabel="Delete"
        description="Its sends and its readers' notes go with it."
        onConfirm={() => setDeleted((count) => count + 1)}
      />
      <p className="text-caption text-ink-2">Confirmed {deleted} times</p>
    </>
  )
}

export default function ConfirmButtonDemo() {
  return (
    <>
      <Case
        title="An action that cannot be undone"
        note="A filled red button; pressed, it asks first in a ConfirmDialog, and only the dialog's action does it."
      >
        <Deleting />
      </Case>
      <Case title="Sizes">
        <ConfirmButton size="sm" label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
        <ConfirmButton label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
        <ConfirmButton size="lg" label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
      </Case>
      <Case title="While it runs, and disabled">
        <ConfirmButton loading label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
        <ConfirmButton disabled label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
      </Case>
    </>
  )
}

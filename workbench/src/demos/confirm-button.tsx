import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Trash } from '../demo'

export const title = 'ConfirmButton'
export const group = 'Actions'

function Deleting({ ui }: { ui: Style }) {
  const [deleted, setDeleted] = useState(0)
  return (
    <>
      <ui.ConfirmButton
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

export default function ConfirmButtonDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="An action that cannot be undone"
        note="The danger button; pressed, it asks first in a ConfirmDialog, and only the dialog's action does it."
      >
        <Deleting ui={ui} />
      </Case>
      <Case title="Sizes">
        <ui.ConfirmButton size="sm" label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
        <ui.ConfirmButton label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
        <ui.ConfirmButton size="lg" label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
      </Case>
      <Case title="While it runs, and disabled">
        <ui.ConfirmButton loading label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
        <ui.ConfirmButton disabled label="Delete the report" confirmLabel="Delete" onConfirm={() => {}} />
      </Case>
      <Case title="In a setting's row" layout="stack">
        <ui.Section title="Danger zone" variant="danger">
          <ui.SettingRow label="Delete the project" inline>
            <ui.ConfirmButton
              label="Delete"
              confirmLabel="Delete project"
              description="Its reports go with it, and cannot be brought back."
              onConfirm={() => {}}
            />
          </ui.SettingRow>
        </ui.Section>
      </Case>
    </>
  )
}

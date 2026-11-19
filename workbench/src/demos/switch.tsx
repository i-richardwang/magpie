import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Switch'
export const group = 'Choices'

export default function SwitchDemo({ ui }: { ui: Style }) {
  const [weekly, setWeekly] = useState(false)
  const [external, setExternal] = useState(true)
  return (
    <>
      <Case title="Off and on, named by aria-label">
        <ui.Switch aria-label="Send weekly" defaultChecked={false} />
        <ui.Switch aria-label="Include charts" defaultChecked />
      </Case>
      <Case title="In a field, controlled" layout="stack">
        <ui.Field label="Send weekly" hint="Every Monday morning, to everyone who follows the report.">
          <ui.Switch checked={weekly} onCheckedChange={setWeekly} />
        </ui.Field>
        <p className="text-caption text-ink-2">Checked: {weekly ? 'on' : 'off'}</p>
      </Case>
      <Case title="Disabled">
        <ui.Switch aria-label="Archive when sent" disabled />
        <ui.Switch aria-label="Keep a copy" disabled defaultChecked />
      </Case>
      <Case title="Invalid" note="The error stands while sharing outside is on." layout="stack">
        <ui.Field
          label="Share outside the company"
          error={external && 'Your administrator has turned off sharing outside the company.'}
        >
          <ui.Switch checked={external} onCheckedChange={setExternal} />
        </ui.Field>
      </Case>
      <Case title="A long label wraps" layout="stack">
        <ui.Field
          className="max-w-xs"
          label="Tell every follower when a report they read is changed after it was sent"
          hint="They are told once a day, with every change listed."
        >
          <ui.Switch defaultChecked />
        </ui.Field>
      </Case>
    </>
  )
}

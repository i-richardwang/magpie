import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Checkbox'
export const group = 'Choices'

const CHANNELS = [
  { value: 'email', label: 'Email' },
  { value: 'chat', label: 'Chat' },
  { value: 'feed', label: 'The team feed' },
]

const TEAMS = [
  { value: 'design', label: 'Design' },
  { value: 'sales', label: 'Sales' },
  { value: 'finance', label: 'Finance' },
  { value: 'support', label: 'Support' },
]

export default function CheckboxDemo({ ui }: { ui: Style }) {
  const [weekly, setWeekly] = useState(true)
  const [sent, setSent] = useState(['email'])
  const [teams, setTeams] = useState(['design'])
  const [agreed, setAgreed] = useState(false)
  const [rows, setRows] = useState<string[]>([])
  return (
    <>
      <Case title="Unticked, ticked and mixed">
        <ui.Checkbox defaultChecked={false}>Include drafts</ui.Checkbox>
        <ui.Checkbox defaultChecked>Include charts</ui.Checkbox>
        <ui.Checkbox indeterminate>Include some teams</ui.Checkbox>
      </Case>
      <Case title="Controlled" layout="stack">
        <ui.Checkbox checked={weekly} onCheckedChange={setWeekly}>
          Send weekly
        </ui.Checkbox>
        <p className="text-caption text-ink-2">Checked: {weekly ? 'yes' : 'no'}</p>
      </Case>
      <Case title="Disabled">
        <ui.Checkbox disabled>Archive when sent</ui.Checkbox>
        <ui.Checkbox disabled defaultChecked>
          Keep a copy
        </ui.Checkbox>
        <ui.Checkbox disabled indeterminate>
          Some teams
        </ui.Checkbox>
      </Case>
      <Case title="The box alone, named by aria-label" note="As a row's box in a list.">
        <ui.CheckboxGroup aria-label="Reports to export" value={rows} onValueChange={setRows} className="flex gap-4">
          <ui.Checkbox value="weekly" aria-label="Weekly numbers" />
          <ui.Checkbox value="monthly" aria-label="Monthly review" />
          <ui.Checkbox value="quarterly" aria-label="Quarterly revenue" />
        </ui.CheckboxGroup>
        <p className="text-caption text-ink-2">Ticked: {rows.join(', ') || 'none'}</p>
      </Case>
      <Case title="A group in a field" layout="stack">
        <ui.Field label="Send by" hint="Each reader gets it every way ticked.">
          <ui.CheckboxGroup value={sent} onValueChange={setSent} className="flex flex-wrap gap-4">
            {CHANNELS.map((channel) => (
              <ui.Checkbox key={channel.value} value={channel.value}>
                {channel.label}
              </ui.Checkbox>
            ))}
          </ui.CheckboxGroup>
        </ui.Field>
        <p className="text-caption text-ink-2">Value: [{sent.join(', ')}]</p>
      </Case>
      <Case
        title="Select all"
        note="The parent box ticks or unticks every team, and is drawn mixed while only some are ticked."
        layout="stack"
      >
        <ui.CheckboxGroup
          aria-label="Teams"
          value={teams}
          onValueChange={setTeams}
          allValues={TEAMS.map((team) => team.value)}
          className="grid gap-2"
        >
          <ui.Checkbox parent>All teams</ui.Checkbox>
          <div className="grid gap-2 pl-6">
            {TEAMS.map((team) => (
              <ui.Checkbox key={team.value} value={team.value}>
                {team.label}
              </ui.Checkbox>
            ))}
          </div>
        </ui.CheckboxGroup>
        <p className="text-caption text-ink-2">Value: [{teams.join(', ')}]</p>
      </Case>
      <Case title="A disabled group" layout="stack">
        <ui.Field label="Send by" hint="Sending is paused." disabled>
          <ui.CheckboxGroup defaultValue={['email']} className="flex gap-4">
            <ui.Checkbox value="email">Email</ui.Checkbox>
            <ui.Checkbox value="chat">Chat</ui.Checkbox>
          </ui.CheckboxGroup>
        </ui.Field>
      </Case>
      <Case title="Invalid" note="The error stands until the box is ticked." layout="stack">
        <ui.Field label="Terms" error={!agreed && 'Agree to the terms to send reports outside the company.'}>
          <ui.Checkbox checked={agreed} onCheckedChange={setAgreed}>
            I agree to the sharing terms
          </ui.Checkbox>
        </ui.Field>
        <ui.Field label="Send by" error="Choose at least one way to send it.">
          <ui.CheckboxGroup defaultValue={[]} className="flex gap-4">
            <ui.Checkbox value="email">Email</ui.Checkbox>
            <ui.Checkbox value="chat">Chat</ui.Checkbox>
          </ui.CheckboxGroup>
        </ui.Field>
      </Case>
      <Case title="A long label" note="How a style fits words longer than its place.">
        <div className="max-w-xs">
          <ui.Checkbox defaultChecked>
            Send a copy of every finished report to the owner of each team it mentions, including teams outside the
            company
          </ui.Checkbox>
        </div>
      </Case>
    </>
  )
}

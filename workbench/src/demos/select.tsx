import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { SelectOption } from '../../../registry/ui/contract/select'
import { Case } from '../demo'

export const title = 'Select'
export const group = 'Choices'

const TEAMS: ReadonlyArray<SelectOption> = [
  { value: 'design', label: 'Design' },
  { value: 'sales', label: 'Sales' },
  { value: 'finance', label: 'Finance' },
  { value: 'support', label: 'Support' },
]

const TIMEZONES: ReadonlyArray<SelectOption> = [
  'Pacific/Honolulu',
  'America/Anchorage',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Sao_Paulo',
  'Atlantic/Azores',
  'Europe/London',
  'Europe/Paris',
  'Europe/Helsinki',
  'Africa/Lagos',
  'Africa/Nairobi',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
  'Pacific/Auckland',
].map((zone) => ({ value: zone, label: zone.replace('_', ' ') }))

export default function SelectDemo({ ui }: { ui: Style }) {
  const [team, setTeam] = useState<string | null>(null)
  const [filter, setFilter] = useState<string | null>(null)
  const [owner, setOwner] = useState('ada')
  const [zone, setZone] = useState('Europe/London')
  const [audience, setAudience] = useState<string | null>(null)
  return (
    <>
      <Case title="Nothing chosen, with a placeholder" layout="stack">
        <ui.Field label="Team" hint="Who the report is for.">
          <ui.Select
            className="max-w-64"
            placeholder="Choose a team"
            options={TEAMS}
            value={team}
            onValueChange={setTeam}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {team ?? 'null'}</p>
      </Case>
      <Case
        title="An option standing for none"
        note="Its label is shown in the trigger while nothing is chosen, in the placeholder's place."
        layout="stack"
      >
        <ui.Field label="Team">
          <ui.Select
            className="max-w-64"
            placeholder="Choose a team"
            options={[{ value: null, label: 'Any team' }, ...TEAMS]}
            value={filter}
            onValueChange={setFilter}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {filter ?? 'null'}</p>
      </Case>
      <Case
        title="Chosen, with an option disabled"
        note="The disabled option is reached and said to be unavailable."
        layout="stack"
      >
        <ui.Field label="Owner">
          <ui.Select
            className="max-w-64"
            options={[
              { value: 'ada', label: 'Ada Lin' },
              { value: 'sam', label: 'Sam Reyes' },
              { value: 'kim', label: 'Kim Osei', disabled: true },
            ]}
            value={owner}
            onValueChange={setOwner}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {owner}</p>
      </Case>
      <Case title="Named by aria-label alone, holding its own choice">
        <ui.Select
          aria-label="Sort by"
          className="w-48"
          defaultValue="recent"
          options={[
            { value: 'recent', label: 'Most recent' },
            { value: 'readers', label: 'Most readers' },
            { value: 'name', label: 'Name' },
          ]}
        />
      </Case>
      <Case title="Small" note="Among small controls: a popover's, a toolbar's, a card's head.">
        <ui.Select
          aria-label="Period"
          className="w-36"
          size="sm"
          defaultValue="week"
          options={[
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
            { value: 'quarter', label: 'This quarter' },
          ]}
        />
        <ui.Button size="sm">Export</ui.Button>
      </Case>
      <Case title="Disabled" layout="stack">
        <ui.Field label="Team">
          <ui.Select className="max-w-64" disabled defaultValue="sales" options={TEAMS} />
        </ui.Field>
        <ui.Field label="Team">
          <ui.Select className="max-w-64" disabled placeholder="Choose a team" options={TEAMS} />
        </ui.Field>
      </Case>
      <Case title="Invalid" note="The error stands until an audience is chosen." layout="stack">
        <ui.Field label="Audience" error={audience === null && 'Choose who can read the report.'}>
          <ui.Select
            className="max-w-64"
            placeholder="Choose an audience"
            options={[
              { value: 'team', label: 'The team' },
              { value: 'company', label: 'The company' },
            ]}
            value={audience}
            onValueChange={setAudience}
          />
        </ui.Field>
      </Case>
      <Case title="Many options" note="Type an option's first letters to move to it." layout="stack">
        <ui.Field label="Time zone">
          <ui.Select className="max-w-64" options={TIMEZONES} value={zone} onValueChange={setZone} />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {zone}</p>
      </Case>
      <Case
        title="Long labels and a long placeholder in a narrow trigger"
        note="Each is cut at the chevron and shown whole in a tooltip; the list is as wide as its longest label needs."
      >
        <ui.Select
          aria-label="Report"
          className="w-48"
          defaultValue="long"
          options={[
            { value: 'long', label: 'Quarterly revenue by region, team and product line' },
            { value: 'short', label: 'Weekly numbers' },
          ]}
        />
        <ui.Select
          aria-label="Report to compare"
          className="w-48"
          placeholder="Choose the report to compare this one with"
          options={[
            { value: 'long', label: 'Quarterly revenue by region, team and product line' },
            { value: 'short', label: 'Weekly numbers' },
          ]}
        />
      </Case>
    </>
  )
}

import { useState } from 'react'

import { Page, Section } from '../components/ui'
import { TreeSelect } from '../components/ui/laper2/combobox'

// What only laper2 has. Nothing shows it; it is here to be type-checked with laper2.

const TEAMS = [
  { value: 'design', label: 'Design', parent: null },
  { value: 'brand', label: 'Brand', parent: 'design' },
  { value: 'sales', label: 'Sales', parent: null },
]

export function Teams() {
  const [team, setTeam] = useState<string | null>(null)
  return (
    <Page title="Teams">
      <Section title="Reports by team">
        <TreeSelect
          aria-label="Team"
          options={TEAMS}
          value={team}
          onValueChange={setTeam}
          placeholder="Every team"
          root="Every team"
          searchPlaceholder="Search teams"
          empty="No team by that name."
        />
      </Section>
    </Page>
  )
}

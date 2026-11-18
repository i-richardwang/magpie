import { useState } from 'react'

import { SettingRow } from '../../../../registry/ui/laper/field'
import { Input } from '../../../../registry/ui/laper/input'
import { Section } from '../../../../registry/ui/laper/section'
import { Segmented } from '../../../../registry/ui/laper/segmented'
import { Select } from '../../../../registry/ui/laper/select'
import { Switch } from '../../../../registry/ui/laper/switch'
import { Case } from '../../demo'

export const title = 'SettingRow'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
]

export default function SettingRowDemo() {
  const [theme, setTheme] = useState('light')
  return (
    <>
      <Case title="A name beside a text field" layout="stack">
        <Section title="Basic info">
          <SettingRow label="Display name">
            <Input defaultValue="North office" />
          </SettingRow>
        </Section>
      </Case>
      <Case title="A name and a hint beside a select" layout="stack">
        <Section title="Language">
          <SettingRow label="Language" hint="Used on every page." width="select">
            <Select defaultValue="en" options={LANGUAGES} />
          </SettingRow>
        </Section>
      </Case>
      <Case title="Inline: a few segments, and a switch" layout="stack">
        <Section title="Appearance">
          <div className="divide-y divide-line">
            <SettingRow label="Theme" hint="Kept on this device only." width="segmented" inline>
              <Segmented
                block
                aria-label="Theme"
                value={theme}
                onValueChange={setTheme}
                options={[
                  { value: 'system', label: 'System' },
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                ]}
              />
            </SettingRow>
            <SettingRow
              label="Show numbers"
              hint="Numbers appear in both layouts; turn them off to hide them in both."
              inline
            >
              <Switch defaultChecked />
            </SettingRow>
          </div>
        </Section>
      </Case>
      <Case title="Disabled" note="The control is disabled; its name stays as it is." layout="stack">
        <Section title="Basic info">
          <SettingRow label="Email">
            <Input defaultValue="team@example.com" disabled />
          </SettingRow>
        </Section>
      </Case>
      <Case
        title="Required and left empty"
        note="Empty the field and leave it: the row says what is missing under it."
        layout="stack"
      >
        <Section title="Basic info">
          <SettingRow label="Display name" missing="A display name is needed.">
            <Input defaultValue="North office" required />
          </SettingRow>
        </Section>
      </Case>
      <Case title="A long name and hint" layout="stack">
        <Section title="Basic info">
          <SettingRow
            label="The name every report sent from this workspace is signed with"
            hint="Readers see it at the foot of each report, beside the date it was sent."
          >
            <Input defaultValue="North office reporting team" />
          </SettingRow>
        </Section>
      </Case>
    </>
  )
}

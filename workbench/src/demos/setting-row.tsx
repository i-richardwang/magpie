import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'
import { PAGES } from '../frame'

export const title = 'SettingRow'
export const group = 'Forms'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
]

/** The bin an app passes a button that deletes. */
const TRASH = PAGES[5].icon

const THEMES = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export default function SettingRowDemo({ ui }: { ui: Style }) {
  const [theme, setTheme] = useState('light')
  return (
    <>
      <Case title="A name beside a text field" layout="stack">
        <ui.Section title="Basic info">
          <ui.SettingRow label="Display name">
            <ui.Input defaultValue="North office" />
          </ui.SettingRow>
        </ui.Section>
      </Case>
      <Case title="A name and a hint beside a select" layout="stack">
        <ui.Section title="Language">
          <ui.SettingRow label="Language" hint="Used on every page." width="select">
            <ui.Select defaultValue="en" options={LANGUAGES} />
          </ui.SettingRow>
        </ui.Section>
      </Case>
      <Case title="Inline: a few segments, and a switch" layout="stack">
        <ui.Section title="Appearance">
          <ui.FieldGroup>
            <ui.SettingRow label="Theme" hint="Kept on this device only." width="segmented" inline>
              <ui.Segmented block aria-label="Theme" value={theme} onValueChange={setTheme} options={THEMES} />
            </ui.SettingRow>
            <ui.SettingRow
              label="Show numbers"
              hint="Numbers appear in both layouts; turn them off to hide them in both."
              inline
            >
              <ui.Switch defaultChecked />
            </ui.SettingRow>
          </ui.FieldGroup>
        </ui.Section>
      </Case>
      <Case title="Settings saved together" note="A FieldGroup, a line between each two." layout="stack">
        <ui.Section title="Profile">
          <ui.FieldGroup>
            <ui.SettingRow label="Display name">
              <ui.Input defaultValue="North office" />
            </ui.SettingRow>
            <ui.SettingRow label="Email">
              <ui.Input defaultValue="team@example.com" />
            </ui.SettingRow>
            <ui.SettingRow label="Language" width="select">
              <ui.Select defaultValue="en" options={LANGUAGES} />
            </ui.SettingRow>
          </ui.FieldGroup>
        </ui.Section>
      </Case>
      <Case title="A FieldGroup turned off" note="While its settings save, every control in it is off." layout="stack">
        <ui.Section title="Profile">
          <ui.FieldGroup disabled>
            <ui.SettingRow label="Display name">
              <ui.Input defaultValue="North office" />
            </ui.SettingRow>
            <ui.SettingRow label="Language" width="select">
              <ui.Select defaultValue="en" options={LANGUAGES} />
            </ui.SettingRow>
          </ui.FieldGroup>
        </ui.Section>
      </Case>
      <Case title="Disabled" note="The control is disabled; its name stays as it is." layout="stack">
        <ui.Section title="Basic info">
          <ui.SettingRow label="Email">
            <ui.Input defaultValue="team@example.com" disabled />
          </ui.SettingRow>
        </ui.Section>
      </Case>
      <Case
        title="Required and left empty"
        note="Empty the field and leave it: the row says what is missing under it."
        layout="stack"
      >
        <ui.Section title="Basic info">
          <ui.SettingRow label="Display name" missing="A display name is needed.">
            <ui.Input defaultValue="North office" required />
          </ui.SettingRow>
        </ui.Section>
      </Case>
      <Case title="What is shown, and an action, in place of a control" layout="stack">
        <ui.Section title="Device">
          <ui.FieldGroup>
            <ui.SettingRow label="Added" inline>
              <span className="text-caption">12 March 2026</span>
            </ui.SettingRow>
            <ui.SettingRow label="Delete the device" inline>
              <ui.Button variant="danger" icon={TRASH}>
                Delete
              </ui.Button>
            </ui.SettingRow>
          </ui.FieldGroup>
        </ui.Section>
      </Case>
      <Case title="A long name and hint" layout="stack">
        <ui.Section title="Basic info">
          <ui.SettingRow
            label="The name every report sent from this workspace is signed with"
            hint="Readers see it at the foot of each report, beside the date it was sent."
          >
            <ui.Input defaultValue="North office reporting team" />
          </ui.SettingRow>
        </ui.Section>
      </Case>
    </>
  )
}

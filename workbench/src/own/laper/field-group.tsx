import { FieldGroup, SettingRow } from '../../../../registry/ui/laper/field'
import { Input } from '../../../../registry/ui/laper/input'
import { Section } from '../../../../registry/ui/laper/section'
import { Select } from '../../../../registry/ui/laper/select'
import { Case } from '../../demo'

export const title = 'FieldGroup'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
]

export default function FieldGroupDemo() {
  return (
    <>
      <Case title="Rows saved together, a line between each two" layout="stack">
        <Section title="Basic info" description="How the workspace is named.">
          <FieldGroup>
            <SettingRow label="Display name">
              <Input defaultValue="North office" />
            </SettingRow>
            <SettingRow label="Email">
              <Input defaultValue="team@example.com" disabled />
            </SettingRow>
            <SettingRow label="Language" width="select">
              <Select defaultValue="en" options={LANGUAGES} />
            </SettingRow>
          </FieldGroup>
        </Section>
      </Case>
      <Case title="Disabled" note="Every control inside is disabled with it." layout="stack">
        <Section title="Basic info">
          <FieldGroup disabled>
            <SettingRow label="Display name">
              <Input defaultValue="North office" />
            </SettingRow>
            <SettingRow label="Language" width="select">
              <Select defaultValue="en" options={LANGUAGES} />
            </SettingRow>
          </FieldGroup>
        </Section>
      </Case>
    </>
  )
}

import { Bell, Building2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../../../../registry/ui/wren/button'
import { Field } from '../../../../registry/ui/wren/field'
import { Form, FormGroup } from '../../../../registry/ui/wren/form'
import { Input } from '../../../../registry/ui/wren/input'
import { Section } from '../../../../registry/ui/wren/section'
import { FieldGroup, SettingRow } from '../../../../registry/ui/wren/setting-row'
import { Switch } from '../../../../registry/ui/wren/switch'
import { Case } from '../../demo'

export const title = 'Form sections'

/** A workspace's name sent off; one called "Taken" comes back refused, by the field's name. */
function Workspace() {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState('Nothing sent yet.')
  return (
    <Form
      errors={errors}
      onFormSubmit={(values) => {
        const name = String(values.name ?? '').trim()
        if (name === 'Taken') {
          setErrors({ name: 'That name is taken.' })
          return
        }
        setErrors({})
        setSent(`Sent: ${name}`)
      }}
    >
      <Field name="name" label="Name" hint="Shown at the foot of every report." required>
        <Input required defaultValue="North office" />
      </Field>
      <Field name="site" label="Website">
        <Input type="url" placeholder="https://" />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary">
          Save
        </Button>
        <span className="text-caption text-ink-2">{sent}</span>
      </div>
    </Form>
  )
}

export default function FormSectionsDemo() {
  return (
    <>
      <Case
        title="A form"
        note="Its fields stacked as they are laid in it, each checked as it is left. A name of Taken comes back from the server as an error on that field, which goes once its value changes."
        layout="stack"
      >
        <Workspace />
      </Case>
      <Case
        title="Groups under ruled headings"
        note="Each group names its fields to a screen reader by its heading and describes them by the line under it; the icon is only drawn."
        layout="stack"
      >
        <Form>
          <FormGroup icon={<Building2 />} title="Workspace" description="How the workspace is named and reached.">
            <Field label="Name">
              <Input defaultValue="North office" />
            </Field>
            <Field label="Website">
              <Input type="url" placeholder="https://" />
            </Field>
          </FormGroup>
          <FormGroup
            icon={<Bell />}
            title="Notifications"
            extra={
              <Button size="sm" variant="ghost">
                Restore defaults
              </Button>
            }
          >
            <Field label="Weekly digest" layout="horizontal">
              <Switch defaultChecked />
            </Field>
          </FormGroup>
        </Form>
      </Case>
      <Case
        title="Folded away"
        note="A collapsible group starts closed; its heading opens it, though not the command at its end. Open, its fields stand as far under its rule as an open group's do."
        layout="stack"
      >
        <Form>
          <FormGroup
            collapsible
            title="Advanced"
            description="Seldom needed."
            extra={
              <Button size="sm" variant="ghost">
                Reset
              </Button>
            }
          >
            <Field label="Webhook">
              <Input type="url" placeholder="https://" />
            </Field>
            <Field label="Secret" hint="Sent with every call, so the receiver knows it came from here.">
              <Input placeholder="whsec_" />
            </Field>
          </FormGroup>
        </Form>
      </Case>
      <Case
        title="Settings in a form"
        note="A Section's settings stand in a form as they do anywhere: 16px clear over and under, their rule between two rows, the form's fields 10px clear."
        layout="stack"
      >
        <Form>
          <Field label="Name" hint="Shown at the foot of every report.">
            <Input defaultValue="North office" />
          </Field>
          <Section title="Delivery">
            <FieldGroup>
              <SettingRow label="Weekly digest" hint="Sent every Monday morning." inline>
                <Switch defaultChecked />
              </SettingRow>
              <SettingRow
                label="The name every report sent from this workspace is signed with"
                hint="Readers see it at the foot of each report, beside the date it was sent."
              >
                <Input defaultValue="North office reporting team" />
              </SettingRow>
            </FieldGroup>
          </Section>
        </Form>
      </Case>
      <Case title="A long heading, description and label wrap" layout="stack">
        <Form>
          <FormGroup
            icon={<Building2 />}
            title="Where the reports of every team in this workspace are sent, and who reads them"
            description="Each team's reports go to its own address; anyone with access to the workspace can read them once they are sent."
            extra={
              <Button size="sm" variant="ghost">
                Restore defaults
              </Button>
            }
          >
            <Field
              label="The address every finished report for the Design and Sales teams is sent to"
              hint="Reports are sent from reports@example.com, so add that address to your contacts or they may be filtered out."
            >
              <Input defaultValue="design-and-sales@example.com" />
            </Field>
          </FormGroup>
        </Form>
      </Case>
    </>
  )
}

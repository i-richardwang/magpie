import { Bell, Building2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../../../../registry/ui/wren/button'
import { Field } from '../../../../registry/ui/wren/field'
import { Form, FormGroup } from '../../../../registry/ui/wren/form'
import { Input } from '../../../../registry/ui/wren/input'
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
        note="A collapsible group starts closed; its heading opens it, though not the command at its end."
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
          </FormGroup>
        </Form>
      </Case>
    </>
  )
}

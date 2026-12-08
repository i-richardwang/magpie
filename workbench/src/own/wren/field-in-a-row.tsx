import { Field } from '../../../../registry/ui/wren/field'
import { Input } from '../../../../registry/ui/wren/input'
import { Switch } from '../../../../registry/ui/wren/switch'
import { Textarea } from '../../../../registry/ui/wren/textarea'
import { Case } from '../../demo'

export const title = 'Field in a row'

export default function FieldInARowDemo() {
  return (
    <>
      <Case
        title="Laid out in a row"
        note="The name's first line stands on the control's: on what is typed, on a textarea's first line, on the middle of a switch. The controls stand in one column at the row's end, so they line up; on a phone each name stands over its control."
        layout="stack"
      >
        <Field label="Display name" hint="Shown on every report." layout="horizontal">
          <Input defaultValue="North office" />
        </Field>
        <Field label="Note" layout="horizontal">
          <Textarea rows={3} defaultValue="Sent every Monday morning." />
        </Field>
        <Field label="Weekly digest" layout="horizontal">
          <Switch defaultChecked />
        </Field>
      </Case>
      <Case
        title="Required and left empty"
        note="Empty the field and leave it: what is missing comes under the control, and the name stays where it stands."
        layout="stack"
      >
        <Field label="Display name" layout="horizontal" required>
          <Input defaultValue="North office" required />
        </Field>
      </Case>
    </>
  )
}

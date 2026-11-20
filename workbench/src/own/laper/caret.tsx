import { CaretLayer } from '../../../../registry/ui/laper/caret'
import { Input } from '../../../../registry/ui/laper/input'
import { Case } from '../../demo'

export const title = 'CaretLayer'

export default function CaretDemo() {
  return (
    <>
      {/* An app mounts it once at its root; mounted here, it draws while this page is shown. */}
      <CaretLayer />
      <Case
        title="In a field"
        note="A 2px bar in the text's colour, blinking 500ms on and 500ms off, gliding to where it goes as one types or moves it."
        layout="stack"
      >
        <div className="w-64">
          <Input aria-label="Name" defaultValue="North wind" />
        </div>
      </Case>
      <Case
        title="The browser's own"
        note="An email or a password field, and anything inside data-caret=native, keeps the browser's caret."
        layout="stack"
      >
        <Input aria-label="Email" type="email" defaultValue="someone@example.com" className="w-64" />
        <div data-caret="native">
          <Input aria-label="Code" defaultValue="A1B2" className="w-64" />
        </div>
      </Case>
    </>
  )
}

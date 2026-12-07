import { useState } from 'react'

import { Autocomplete } from '../../../../registry/ui/wren/autocomplete'
import { Checkbox } from '../../../../registry/ui/wren/checkbox'
import { Input } from '../../../../registry/ui/wren/input'
import { NumberField } from '../../../../registry/ui/wren/number-field'
import { PasswordInput } from '../../../../registry/ui/wren/password-input'
import { Select } from '../../../../registry/ui/wren/select'
import { Case, Icon } from '../../demo'

export const title = 'Field sizes and ends'

/** A key, as an app's icon draws one. */
const Key = () => (
  <Icon d="M15.5 7.5 19 4m2-2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3m-6.6 7.4a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78z" />
)

/** A globe, as an app's icon draws one. */
const Globe = () => (
  <Icon d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z" />
)

const REPORTS = [
  { value: 'long', label: 'Quarterly revenue by region, team and product line' },
  { value: 'weekly', label: 'Weekly numbers' },
]

/** A select that may be emptied, holding its own choice. */
function Clearable(props: { className: string; size?: 'sm' | 'md'; variant?: 'field' | 'ghost' }) {
  const [report, setReport] = useState<string | null>('long')
  return (
    <Select<string | null>
      aria-label="Report"
      placeholder="Choose a report"
      options={REPORTS}
      value={report}
      onValueChange={setReport}
      clearable
      {...props}
    />
  )
}

/** An autocomplete given a suffix, searching while Searching is ticked. */
function Suffixed() {
  const [value, setValue] = useState('Quarterly revenue by region, team and product line')
  const [searching, setSearching] = useState(true)
  return (
    <>
      <Autocomplete
        aria-label="Site"
        className="w-56"
        value={value}
        onValueChange={setValue}
        options={[]}
        searching={searching}
        suffix={<Globe />}
      />
      <Checkbox checked={searching} onCheckedChange={setSearching}>
        Searching
      </Checkbox>
    </>
  )
}

const ADDRESSES = ['design', 'design-and-sales', 'sales', 'support']

/** A narrow autocomplete given a unit in words, its suggestions those starting with what is typed, searching while Searching is ticked. */
function Unit() {
  const [value, setValue] = useState('design-and-sales')
  const [searching, setSearching] = useState(false)
  return (
    <>
      <Autocomplete
        aria-label="Address"
        className="w-48"
        value={value}
        onValueChange={setValue}
        options={ADDRESSES.filter((each) => each.startsWith(value)).map((each) => ({ value: each }))}
        searching={searching}
        suffix=".reports.example.com"
      />
      <Checkbox checked={searching} onCheckedChange={setSearching}>
        Searching
      </Checkbox>
    </>
  )
}

export default function FieldEndsDemo() {
  return (
    <>
      <Case
        title="Inputs in each size, with what stands at either end"
        note="An icon before and a unit after; what is typed scrolls between them."
        layout="stack"
      >
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Input
            key={size}
            aria-label={`Budget, ${size}`}
            size={size}
            className="max-w-64"
            prefix={<Key />}
            suffix="USD per quarter"
            defaultValue="1,250,000 for the regional teams"
          />
        ))}
        <PasswordInput aria-label="Secret" prefix={<Key />} className="max-w-64" defaultValue="orbit-lantern-meadow" />
      </Case>
      <Case
        title="Empty in each size, with a placeholder"
        note="The placeholder stands where the browser would set its own, on the line of what is typed."
        layout="stack"
      >
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Input
            key={size}
            aria-label={`Budget, ${size}, empty`}
            size={size}
            className="max-w-64"
            prefix={<Key />}
            suffix="USD per quarter"
            placeholder="Amount"
          />
        ))}
      </Case>
      <Case
        title="Narrow, with a long unit"
        note="Words beside what is typed keep to one line, as the field does: where there is no room for them, they give way to what is typed, which keeps a third of the field, the longest first, and are cut, shown whole as the pointer rests on the field or Tab brings the focus into it."
      >
        <Input aria-label="Budget" className="w-40" suffix="USD per quarter, before tax" defaultValue="1,250,000" />
        <Input
          aria-label="Budget, empty"
          className="w-56"
          prefix="Budget"
          suffix="USD per quarter"
          placeholder="Amount"
        />
      </Case>
      <Case title="Number fields in each size" layout="stack">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <NumberField
            key={size}
            aria-label={`Readers, ${size}`}
            size={size}
            className="max-w-56"
            defaultValue={12345678}
          />
        ))}
      </Case>
      <Case
        title="Autocomplete with a suffix, searching"
        note="The spinner stands in the suffix's place; untick Searching and the suffix comes back, the field keeping its width."
      >
        <Suffixed />
      </Case>
      <Case
        title="Autocomplete with a unit in words, narrow"
        note="The unit keeps to one line and gives way to what is typed, which keeps a third of the field; it is cut, shown whole as the pointer rests on the field or Tab brings the focus into it. Tick Searching: the spinner stands at its end, the field keeping its width."
      >
        <Unit />
      </Case>
      <Case
        title="Selects in each size and look, clearable, with a long choice"
        note="The choice is cut before the cross that empties it; the ghost has no shell until the pointer is over it."
        layout="stack"
      >
        <Clearable className="max-w-56" />
        <Clearable className="max-w-56" size="sm" />
        <Clearable className="max-w-56" variant="ghost" />
        <Clearable className="max-w-56" size="sm" variant="ghost" />
      </Case>
    </>
  )
}

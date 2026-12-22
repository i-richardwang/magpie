import { useState } from 'react'

import { Select } from '../../../../registry/ui/cromma/select'
import { Case } from '../../demo'

export const title = 'Select, quiet'

const MODELS = [
  { value: 'default', label: 'Default' },
  { value: 'careful', label: 'Careful, for work that must be right the first time' },
  { value: 'quick', label: 'Quick' },
]

export default function SelectLooksDemo() {
  const [model, setModel] = useState('default')
  return (
    <>
      <Case title="Quiet" note="The choice in words alone, lit under the pointer and while its list is open.">
        <Select aria-label="Model" variant="quiet" options={MODELS} value={model} onValueChange={setModel} />
        <Select
          aria-label="Model, not to be changed"
          variant="quiet"
          options={MODELS}
          value={model}
          onValueChange={setModel}
          disabled
        />
      </Case>
      <Case title="Quiet, in little room" note="Never wider than what holds it, its words cut.">
        <div className="w-40">
          <Select aria-label="Model, in little room" variant="quiet" options={MODELS} defaultValue="careful" />
        </div>
      </Case>
    </>
  )
}

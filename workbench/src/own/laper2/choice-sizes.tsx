import { useState } from 'react'

import { Segmented } from '../../../../registry/ui/laper2/segmented'
import { Switch } from '../../../../registry/ui/laper2/switch'
import { Case } from '../../demo'

export const title = 'Switch and Segmented sizes'

const RANGES = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

export default function ChoiceSizesDemo() {
  const [range, setRange] = useState('week')
  return (
    <>
      <Case title="Switch" note="Laper's toggle at its usual size, 36 × 18, and its small one, 32 × 16.">
        <Switch defaultChecked aria-label="Usual" />
        <Switch defaultChecked size="sm" aria-label="Small" />
        <Switch aria-label="Small, off" size="sm" />
      </Case>
      <Case title="Segmented" note="Laper's segmented control at its own size, 30px, and its larger one, 36px.">
        <Segmented aria-label="Range" options={RANGES} value={range} onValueChange={setRange} className="self-center" />
        <Segmented
          aria-label="Range, larger"
          options={RANGES}
          value={range}
          onValueChange={setRange}
          size="md"
          className="self-center"
        />
      </Case>
    </>
  )
}

import { useState } from 'react'

import { ColorPicker } from '../../../../registry/ui/laper/color'
import { Case } from '../../demo'

export const title = 'Colour picker'

/** A palette of nine, as a chart can tell apart at one lightness. */
const NINE = [
  { value: 'teal', label: 'Teal', color: '#00897B' },
  { value: 'blue', label: 'Blue', color: '#1976D2' },
  { value: 'violet', label: 'Violet', color: '#5E35B1' },
  { value: 'plum', label: 'Plum', color: '#6A1B9A' },
  { value: 'rose', label: 'Rose', color: '#D81B60' },
  { value: 'brick', label: 'Brick', color: '#C62828' },
  { value: 'amber', label: 'Amber', color: '#F4A300' },
  { value: 'olive', label: 'Olive', color: '#6B8E23' },
  { value: 'sky', label: 'Sky', color: '#0277BD' },
]

/** Seven: one in the middle and six round it, as Laper's first ring. */
const SEVEN = [
  { value: 'brick', label: 'Brick', color: '#B71C1C' },
  { value: 'red', label: 'Red', color: '#C62828' },
  { value: 'scarlet', label: 'Scarlet', color: '#D32F2F' },
  { value: 'coral', label: 'Coral', color: '#E53935' },
  { value: 'orange', label: 'Orange', color: '#E65100' },
  { value: 'ochre', label: 'Ochre', color: '#BF6A00' },
  { value: 'amber', label: 'Amber', color: '#F4A300' },
]

function Picker(props: { options: typeof NINE; initial: string }) {
  const [value, setValue] = useState(props.initial)
  return <ColorPicker aria-label="Colour" options={props.options} value={value} onValueChange={setValue} />
}

export default function ColorDemo() {
  return (
    <>
      <Case
        title="Nine colours"
        note="One in the middle, the rest in a ring round it; pressing one chooses it and closes the lens."
      >
        <Picker options={NINE} initial="teal" />
      </Case>
      <Case title="Seven colours" note="Six round the middle: Laper's first ring.">
        <Picker options={SEVEN} initial="brick" />
      </Case>
    </>
  )
}

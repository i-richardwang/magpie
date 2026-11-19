import { useState } from 'react'

import type { ColorOption } from '../../../registry/ui/contract/color'
import type { Style } from '../../../styles'
import { Case } from '../demo'

export const title = 'Colour'
export const group = 'Choices'

/** A palette of nine, as a chart can tell apart at one lightness. */
const NINE: ColorOption[] = [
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

/** Seven, light and dark ones among them: one in the middle and six round it, where a style rings them. */
const SEVEN: ColorOption[] = [
  { value: 'brick', label: 'Brick', color: '#B71C1C' },
  { value: 'red', label: 'Red', color: '#C62828' },
  { value: 'coral', label: 'Coral', color: '#E53935' },
  { value: 'orange', label: 'Orange', color: '#E65100' },
  { value: 'amber', label: 'Amber', color: '#F4A300' },
  { value: 'lime', label: 'Lime', color: '#C4F042' },
  { value: 'sand', label: 'Sand', color: '#F3E5C0' },
]

/** The role tokens a page may name, each a colour a series could be drawn in. */
const ROLES = [
  { name: 'Brand', color: 'var(--color-brand)' },
  { name: 'Info', color: 'var(--color-info)' },
  { name: 'Success', color: 'var(--color-success)' },
  { name: 'Warning', color: 'var(--color-warning)' },
  { name: 'Danger', color: 'var(--color-danger)' },
]

function Picker({ ui, options, initial }: { ui: Style; options: ColorOption[]; initial: string }) {
  const [value, setValue] = useState(initial)
  return <ui.ColorPicker aria-label="Colour" options={options} value={value} onValueChange={setValue} />
}

export default function ColorDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Swatch"
        note="The colour a series is drawn in, beside its name: drawn only, the name is what is read."
      >
        {ROLES.map((each) => (
          <span key={each.name} className="flex items-center gap-1.5 text-caption text-ink-2">
            <ui.Swatch color={each.color} />
            {each.name}
          </span>
        ))}
      </Case>
      <Case title="Swatch beside a title" note="The larger size, by a dialog's title.">
        <span className="flex items-center gap-2 text-headline text-ink">
          <ui.Swatch size="md" color="#00897B" />
          North
        </span>
      </Case>
      <Case title="Swatch in running text">
        <p className="text-body text-ink">
          The <ui.Swatch color="#1976D2" /> blue line is this year; the <ui.Swatch color="#F4A300" /> amber one, last
          year.
        </p>
      </Case>
      <Case title="Colour picker, nine colours" note="Pressing a colour chooses it; the arrow keys move and choose.">
        <Picker ui={ui} options={NINE} initial="teal" />
      </Case>
      <Case title="Colour picker, seven colours" note="Pale and dark colours, each ticked so the tick reads on it.">
        <Picker ui={ui} options={SEVEN} initial="sand" />
      </Case>
    </>
  )
}

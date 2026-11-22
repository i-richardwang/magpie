import { useState } from 'react'

import type { ColorOption } from '../../../registry/ui/contract/color'
import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'ColorPicker'
export const group = 'Choices'

/** A full palette, thirty-seven from deep red round the spectrum, as a style with a honeycomb fills its rings. */
const FULL: ColorOption[] = [
  { value: 'crimson-blood', label: 'Crimson Blood', color: '#B71C1C' },
  { value: 'ferrari-red', label: 'Ferrari Red', color: '#C62828' },
  { value: 'signal-red', label: 'Signal Red', color: '#D32F2F' },
  { value: 'scarlet', label: 'Scarlet', color: '#E53935' },
  { value: 'burnt-orange', label: 'Burnt Orange', color: '#E65100' },
  { value: 'copper-rust', label: 'Copper Rust', color: '#BF6A00' },
  { value: 'amber-gold', label: 'Amber Gold', color: '#F4A300' },
  { value: 'oscar-gold', label: 'Oscar Gold', color: '#FFD700' },
  { value: 'military-olive', label: 'Military Olive', color: '#4B5320' },
  { value: 'olive-drab', label: 'Olive Drab', color: '#6B8E23' },
  { value: 'grass-green', label: 'Grass Green', color: '#2E7D32' },
  { value: 'spring-green', label: 'Spring Green', color: '#388E3C' },
  { value: 'slate-forest', label: 'Slate Forest', color: '#2C3E35' },
  { value: 'british-green', label: 'British Green', color: '#0D3D2A' },
  { value: 'racing-green', label: 'Racing Green', color: '#1A4A35' },
  { value: 'emerald-forest', label: 'Emerald Forest', color: '#2D6B4F' },
  { value: 'jade-green', label: 'Jade Green', color: '#3D8B68' },
  { value: 'charcoal-green', label: 'Charcoal Green', color: '#3E524A' },
  { value: 'lichen-gray', label: 'Lichen Gray', color: '#78948A' },
  { value: 'deep-teal', label: 'Deep Teal', color: '#006B5A' },
  { value: 'tiffany-cyan', label: 'Tiffany Cyan', color: '#00A78E' },
  { value: 'midnight-teal', label: 'Midnight Teal', color: '#004D40' },
  { value: 'persian-green', label: 'Persian Green', color: '#00897B' },
  { value: 'cerulean', label: 'Cerulean', color: '#0277BD' },
  { value: 'ocean-blue', label: 'Ocean Blue', color: '#1976D2' },
  { value: 'cobalt-blue', label: 'Cobalt Blue', color: '#1565C0' },
  { value: 'sapphire-blue', label: 'Sapphire Blue', color: '#0D47A1' },
  { value: 'indigo-blue', label: 'Indigo Blue', color: '#3F51B5' },
  { value: 'deep-violet', label: 'Deep Violet', color: '#4527A0' },
  { value: 'royal-purple', label: 'Royal Purple', color: '#5E35B1' },
  { value: 'orchid-purple', label: 'Orchid Purple', color: '#6A1B9A' },
  { value: 'magic-purple', label: 'Magic Purple', color: '#7B1FA2' },
  { value: 'burgundy-rose', label: 'Burgundy Rose', color: '#880E4F' },
  { value: 'cerise', label: 'Cerise', color: '#AD1457' },
  { value: 'rose-red', label: 'Rose Red', color: '#C2185B' },
  { value: 'fuchsia-pink', label: 'Fuchsia Pink', color: '#D81B60' },
  { value: 'sage-gray', label: 'Sage Gray', color: '#566E62' },
]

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

/** Seven, light and dark ones among them: one in the middle and six round it, where a style lays them on a honeycomb. */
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
  { name: 'Chart 1', color: 'var(--color-chart-1)' },
  { name: 'Chart 2', color: 'var(--color-chart-2)' },
  { name: 'Chart 3', color: 'var(--color-chart-3)' },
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
      <Case title="Colour picker, a full palette" note="Pressing a colour chooses it; the arrow keys move and choose.">
        <Picker ui={ui} options={FULL} initial="burgundy-rose" />
      </Case>
      <Case title="Colour picker, nine colours">
        <Picker ui={ui} options={NINE} initial="teal" />
      </Case>
      <Case title="Colour picker, seven colours" note="Pale and dark colours, each ticked so the tick reads on it.">
        <Picker ui={ui} options={SEVEN} initial="sand" />
      </Case>
    </>
  )
}

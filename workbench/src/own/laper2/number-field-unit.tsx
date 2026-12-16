import { NumberField } from '../../../../registry/ui/laper2/number-field'
import { Case } from '../../demo'

export const title = 'Number field unit'

export default function NumberFieldUnitDemo() {
  return (
    <>
      <Case
        title="With a unit"
        note="What the number counts, set inside the box at its end (laper2's own `unit`); the figures stay centred."
        layout="stack"
      >
        <NumberField aria-label="Storage" unit="GB" defaultValue={250} min={0} />
        <NumberField aria-label="Trial" unit="days" defaultValue={14} min={1} max={30} />
        <NumberField aria-label="Seats" unit="seats" placeholder="Seats" min={1} />
      </Case>
      <Case title="Narrow, with a unit" layout="stack">
        <div className="w-56">
          <NumberField aria-label="Storage, narrow" unit="GB" defaultValue={1250000} min={0} />
        </div>
      </Case>
    </>
  )
}

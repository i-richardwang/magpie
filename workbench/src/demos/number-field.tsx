import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'NumberField'
export const group = 'Forms'

export default function NumberFieldDemo({ ui }: { ui: Style }) {
  const [copies, setCopies] = useState<number | null>(1)
  const [committed, setCommitted] = useState<number | null>(1)
  const [readers, setReaders] = useState<number | null>(null)
  const [ordered, setOrdered] = useState<number | null>(12)
  return (
    <>
      <Case
        title="Bounded and stepped"
        note="The arrow keys step by 1, Shift by 10, Alt by 0.1; Home and End go to 1 and 99, and a value typed past either is brought back as the field is left."
        layout="stack"
      >
        <ui.Field label="Copies" hint="Between 1 and 99.">
          <ui.NumberField
            className="max-w-64"
            value={copies}
            onValueChange={setCopies}
            onValueCommitted={setCommitted}
            min={1}
            max={99}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">
          Value: {copies ?? 'empty'} · committed: {committed ?? 'empty'}
        </p>
      </Case>
      <Case title="Empty, with a placeholder" layout="stack">
        <ui.Field label="Readers">
          <ui.NumberField className="max-w-64" placeholder="Any number" value={readers} onValueChange={setReaders} />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: {readers ?? 'empty (null)'}</p>
      </Case>
      <Case title="Named by aria-label alone">
        <ui.NumberField aria-label="Rows per page" className="w-40" defaultValue={25} step={5} min={5} max={100} />
      </Case>
      <Case
        title="Written as the page's language writes it"
        note="Unless its format says otherwise: 1234 as 1,234 in English. A year is written without grouping."
        layout="stack"
      >
        <ui.Field label="Seats">
          <ui.NumberField className="max-w-64" defaultValue={1234} />
        </ui.Field>
        <ui.Field label="Year">
          <ui.NumberField className="max-w-64" defaultValue={2026} format={{ useGrouping: false }} />
        </ui.Field>
      </Case>
      <Case title="Written with a format" layout="stack">
        <ui.Field label="Budget">
          <ui.NumberField
            className="max-w-64"
            defaultValue={1250.5}
            format={{ style: 'currency', currency: 'USD' }}
            step={50}
          />
        </ui.Field>
        <ui.Field label="Share of readers">
          <ui.NumberField
            className="max-w-64"
            defaultValue={0.42}
            format={{ style: 'percent' }}
            step={0.01}
            min={0}
            max={1}
          />
        </ui.Field>
        <ui.Field label="Hours spent" hint="Kept to one place after the point.">
          <ui.NumberField className="max-w-64" defaultValue={7.5} format={{ maximumFractionDigits: 1 }} step={0.5} />
        </ui.Field>
      </Case>
      <Case title="Disabled and read-only" layout="stack">
        <ui.Field label="Copies">
          <ui.NumberField className="max-w-64" defaultValue={3} disabled />
        </ui.Field>
        <ui.Field label="Report number">
          <ui.NumberField className="max-w-64" defaultValue={412} readOnly />
        </ui.Field>
      </Case>
      <Case
        title="Invalid"
        note="allowOutOfRange keeps a value past the bound for the caller's error to find."
        layout="stack"
      >
        <ui.Field label="Copies" hint="At most 9." error={ordered !== null && ordered > 9 && 'At most 9 copies.'}>
          <ui.NumberField
            className="max-w-64"
            value={ordered}
            onValueChange={setOrdered}
            min={1}
            max={9}
            allowOutOfRange
          />
        </ui.Field>
      </Case>
      <Case
        title="A long number and a long placeholder in a narrow field"
        note="The placeholder is cut with an ellipsis, whether or not the field has the focus."
      >
        <ui.NumberField aria-label="Total readers" className="w-40" defaultValue={12345678901234} />
        <ui.NumberField aria-label="Readers expected" className="w-40" placeholder="Readers expected this quarter" />
      </Case>
    </>
  )
}

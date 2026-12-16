import { useState } from 'react'

import type { ComboboxOption } from '../../../../registry/ui/contract/combobox'
import { Combobox } from '../../../../registry/ui/laper2/combobox'
import { Select } from '../../../../registry/ui/laper2/select'
import { Case } from '../../demo'

export const title = 'Select and Combobox looks'

const SORTS = [
  { value: 'recent', label: 'Most recent' },
  { value: 'name', label: 'Name' },
  { value: 'size', label: 'Size' },
]

const SIZES = [
  { value: 10, label: '10' },
  { value: 25, label: '25' },
  { value: 50, label: '50' },
  { value: 100, label: '100' },
]

const OWNERS: ComboboxOption[] = [
  { value: 'ada', label: 'Ada Lovelace', detail: 'Engineering' },
  { value: 'grace', label: 'Grace Hopper', detail: 'Compilers' },
  { value: 'alan', label: 'Alan Turing' },
]

function Owner(props: { variant?: 'field' | 'pill'; loading?: boolean }) {
  const [owner, setOwner] = useState<ComboboxOption | null>(OWNERS[0] ?? null)
  const [term, setTerm] = useState('')
  const found = OWNERS.filter((each) => each.label.toLowerCase().includes(term.toLowerCase()))
  const common = {
    options: found,
    value: owner,
    onValueChange: setOwner,
    onTermChange: setTerm,
    empty: 'No one by that name',
    searchPlaceholder: 'Search people',
    clearable: true,
  }
  return props.variant === 'pill' ? (
    <Combobox {...common} variant="pill" aria-label="Owner" placeholder="Anyone" />
  ) : (
    <div className="w-60">
      <Combobox {...common} aria-label="Owner" placeholder="Choose an owner" loading={props.loading} />
    </div>
  )
}

export default function SelectLooksDemo() {
  const [sort, setSort] = useState('recent')
  const [size, setSize] = useState(25)
  return (
    <>
      <Case title="Compact" note="Laper's dropdown select as its pagination sizes it, 32 × 80, its chevron turning.">
        <Select aria-label="Rows a page" variant="compact" options={SIZES} value={size} onValueChange={setSize} />
      </Case>
      <Case title="Pill" note="A page header's pill, Laper's plaque, as wide as its words.">
        <Select aria-label="Sort" variant="pill" options={SORTS} value={sort} onValueChange={setSort} />
        <Owner variant="pill" />
        <Select aria-label="Sort" variant="pill" options={SORTS} value={sort} onValueChange={setSort} disabled />
      </Case>
      <Case title="Saving a choice" note="Laper's loader stands in the chevron's place, and no other can be chosen.">
        <div className="w-60">
          <Select aria-label="Sort" options={SORTS} value={sort} onValueChange={setSort} loading />
        </div>
        <Owner loading />
      </Case>
    </>
  )
}

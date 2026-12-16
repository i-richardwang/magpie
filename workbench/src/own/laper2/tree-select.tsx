import { useState } from 'react'

import { TreeSelect } from '../../../../registry/ui/laper2/combobox'
import type { TreeOption } from '../../../../registry/ui/laper2/tree'
import { Case } from '../../demo'

export const title = 'TreeSelect'

/** Places lying within one another: countries, their provinces and states, and their cities. */
const PLACES: TreeOption[] = [
  { value: 'ca', label: 'Canada', parent: null },
  { value: 'on', label: 'Ontario', parent: 'ca' },
  { value: 'toronto', label: 'Toronto', parent: 'on' },
  { value: 'ottawa', label: 'Ottawa', parent: 'on' },
  { value: 'hamilton', label: 'Hamilton', parent: 'on' },
  { value: 'qc', label: 'Quebec', parent: 'ca' },
  { value: 'montreal', label: 'Montreal', parent: 'qc' },
  { value: 'quebec-city', label: 'Quebec City', parent: 'qc' },
  { value: 'bc', label: 'British Columbia', parent: 'ca' },
  { value: 'vancouver', label: 'Vancouver', parent: 'bc' },
  { value: 'victoria', label: 'Victoria', parent: 'bc' },
  { value: 'au', label: 'Australia', parent: null },
  { value: 'nsw', label: 'New South Wales', parent: 'au' },
  { value: 'sydney', label: 'Sydney', parent: 'nsw' },
  { value: 'newcastle', label: 'Newcastle', parent: 'nsw' },
  { value: 'vic', label: 'Victoria', parent: 'au' },
  { value: 'melbourne', label: 'Melbourne', parent: 'vic' },
  { value: 'nz', label: 'New Zealand', parent: null },
  { value: 'auckland', label: 'Auckland', parent: 'nz' },
  { value: 'wellington', label: 'Wellington', parent: 'nz' },
]

/** A pill in a page's header choosing a place, held here as an app holds it. */
function Place(props: {
  initial: string | null
  options?: TreeOption[] | undefined
  searching?: boolean | undefined
  empty?: string | undefined
}) {
  const [value, setValue] = useState(props.initial)
  return (
    <TreeSelect
      aria-label="Place"
      options={props.options ?? PLACES}
      value={value}
      onValueChange={setValue}
      placeholder="Everywhere"
      root="Everywhere"
      searchPlaceholder="Country, province or city"
      empty={props.empty ?? 'No place by that name'}
      searching={props.searching}
    />
  )
}

export default function TreeSelectDemo() {
  return (
    <>
      <Case
        title="Nothing chosen"
        note="Opened, the card lists the first level; a place with places in it opens them, and typing searches every level at once."
      >
        <Place initial={null} />
      </Case>
      <Case
        title="A place chosen"
        note="The pill names it by its path. Opened, the card lists what lies beside it, under the path, each step of which chooses what it names."
      >
        <Place initial="toronto" />
      </Case>
      <Case
        title="A place with places in it chosen"
        note="Opened, the card lists what lies in it. Backspace in the empty search chooses what it lies in."
      >
        <Place initial="on" />
      </Case>
      <Case title="While the places are on their way" note="The list says it is searching in their place.">
        <Place initial={null} options={[]} searching />
      </Case>
      <Case title="The places could not be read" note="The list says so in their place.">
        <Place initial={null} options={[]} empty="The places could not be read" />
      </Case>
    </>
  )
}

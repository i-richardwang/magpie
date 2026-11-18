import { useState } from 'react'

import { SearchInput } from '../../../../registry/ui/laper/search'
import { Case, useSlowSearch } from '../../demo'

export const title = 'Search input'

const NAMES = ['Weekly sales', 'Monthly report card', 'Support queue', 'Field notes', 'Opening remarks']

function Plain({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="w-72">
      <SearchInput aria-label="Search reports" placeholder="Search reports" value={value} onValueChange={setValue} />
    </div>
  )
}

function Slow() {
  const { term, found, searching, search } = useSlowSearch(
    (typed) => NAMES.filter((name) => name.toLowerCase().includes(typed.toLowerCase())),
    900,
  )
  return (
    <div className="grid w-72 gap-3">
      <SearchInput
        aria-label="Search reports slowly"
        placeholder="Search reports"
        value={term}
        onValueChange={search}
        searching={searching}
      />
      <ul className="grid gap-1 text-caption text-ink-2">
        {found.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  )
}

export default function SearchDemo() {
  return (
    <>
      <Case
        title="Empty, and with something typed"
        note="Once something is typed, the button that empties it; Escape empties it too."
      >
        <Plain initial="" />
        <Plain initial="weekly" />
      </Case>
      <Case title="While the list follows what was typed" note="A spinner at its end until the list has caught up.">
        <Slow />
      </Case>
    </>
  )
}

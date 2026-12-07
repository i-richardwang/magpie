import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, useSlowSearch } from '../demo'

export const title = 'SearchInput'
export const group = 'Forms'

const NAMES = ['Weekly sales', 'Monthly report card', 'Support queue', 'Field notes', 'Opening remarks']

function Plain({ ui, initial }: { ui: Style; initial: string }) {
  const [value, setValue] = useState(initial)
  return (
    <ui.SearchInput
      className="w-64"
      aria-label="Search reports"
      placeholder="Search reports"
      value={value}
      onValueChange={setValue}
    />
  )
}

function Narrow({ ui, initial }: { ui: Style; initial: string }) {
  const [value, setValue] = useState(initial)
  return (
    <ui.SearchInput
      className="w-40"
      aria-label="Search every report"
      placeholder="Search every report the team has written"
      value={value}
      onValueChange={setValue}
    />
  )
}

/** A list narrowed as one types, answered after a wait as a server would. */
function Slow({ ui }: { ui: Style }) {
  const { term, found, searching, search } = useSlowSearch(
    (typed) => NAMES.filter((name) => name.toLowerCase().includes(typed.toLowerCase())),
    900,
  )
  return (
    <div className="grid w-64 gap-3">
      <ui.SearchInput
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

/** A field given no width, searching while Searching is ticked. */
function Unsized({ ui }: { ui: Style }) {
  const [value, setValue] = useState('')
  const [searching, setSearching] = useState(false)
  return (
    <>
      <ui.SearchInput
        aria-label="Search the team"
        placeholder="Search the team"
        value={value}
        onValueChange={setValue}
        searching={searching}
      />
      <ui.Checkbox checked={searching} onCheckedChange={setSearching}>
        Searching
      </ui.Checkbox>
    </>
  )
}

export default function SearchDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Empty, and with something typed"
        note="Once something is typed, the button that empties it; Escape empties it too."
      >
        <Plain ui={ui} initial="" />
        <Plain ui={ui} initial="weekly" />
      </Case>
      <Case title="While the list follows what was typed" note="The sign of work until the list has caught up.">
        <Slow ui={ui} />
      </Case>
      <Case
        title="Given no width"
        note="Type, then tick Searching: it keeps its width as the button that empties it and the sign of work come and go."
      >
        <Unsized ui={ui} />
      </Case>
      <Case
        title="Narrow, with a long placeholder and a long search"
        note="The placeholder is cut with an ellipsis at the field's end, whether or not the field has the focus, and what is typed scrolls inside it, clear of the button that empties it."
      >
        <Narrow ui={ui} initial="" />
        <Narrow ui={ui} initial="Quarterly revenue by region, team and product line" />
      </Case>
    </>
  )
}

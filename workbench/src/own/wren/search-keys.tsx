import { useState } from 'react'

import { Checkbox } from '../../../../registry/ui/wren/checkbox'
import { SearchInput } from '../../../../registry/ui/wren/search'
import { Case } from '../../demo'

export const title = 'SearchInput on Enter'

function Plain(props: { initial: string; keys: readonly string[]; placeholder?: string; className?: string }) {
  const { initial, keys, placeholder = 'Search reports', className = 'w-60' } = props
  const [value, setValue] = useState(initial)
  return (
    <div className={className}>
      <SearchInput
        aria-label="Search reports"
        placeholder={placeholder}
        value={value}
        onValueChange={setValue}
        keys={keys}
      />
    </div>
  )
}

function OnEnter() {
  const [value, setValue] = useState('')
  const [searched, setSearched] = useState<string | null>(null)
  return (
    <div className="grid w-60 gap-3">
      <SearchInput
        aria-label="Search reports on Enter"
        placeholder="Search reports"
        value={value}
        onValueChange={setValue}
        onSearch={setSearched}
        keys={['mod', 'J']}
      />
      <p className="text-caption text-ink-2">
        {searched === null ? 'Nothing searched yet.' : `Searched for “${searched}”.`}
      </p>
    </div>
  )
}

/** A field given no width, with keys, in a place as wide as what it holds, searching while Searching is ticked. */
function Unsized() {
  const [value, setValue] = useState('')
  const [searching, setSearching] = useState(false)
  return (
    <>
      <div className="w-fit">
        <SearchInput
          aria-label="Search the team"
          placeholder="Search the team"
          value={value}
          onValueChange={setValue}
          searching={searching}
          keys={['mod', 'Shift', 'F']}
        />
      </div>
      <Checkbox checked={searching} onCheckedChange={setSearching}>
        Searching
      </Checkbox>
    </>
  )
}

export default function SearchKeysDemo() {
  return (
    <>
      <Case
        title="Searched on Enter, brought into focus by its keys"
        note="Mod+J anywhere on the page puts the focus in it; its keys are shown while it is empty and has no focus."
      >
        <OnEnter />
      </Case>
      <Case title="With its keys, and something typed" note="The keys give way to what is typed.">
        <Plain initial="" keys={['mod', 'F']} />
        <Plain initial="field" keys={['mod', 'F']} />
      </Case>
      <Case
        title="Narrow, with three keys and a long placeholder"
        note="The placeholder is cut with an ellipsis before the keys, and once the field has the focus, before the field's end; what is typed takes the room they leave, cut at the button that empties it until the field has the focus, then scrolling."
      >
        <Plain
          initial=""
          keys={['mod', 'Shift', 'F']}
          placeholder="Search every report the team has written"
          className="w-44"
        />
        <Plain
          initial="Quarterly revenue by region, team and product line"
          keys={['mod', 'Shift', 'F']}
          className="w-44"
        />
      </Case>
      <Case
        title="Given no width, with keys"
        note="In a place as wide as what it holds, it is 240px. Focus it, type, then tick Searching: the keys, the button that empties it and the sign of work come and go, and it keeps its width."
      >
        <Unsized />
      </Case>
    </>
  )
}

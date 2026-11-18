import { useState } from 'react'

import { SearchInput } from '../../../../registry/ui/wren/search'
import { Case } from '../../demo'

export const title = 'Search input, searched on Enter'

function Plain({ initial, keys }: { initial: string; keys: readonly string[] }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="w-60">
      <SearchInput
        aria-label="Search reports"
        placeholder="Search reports"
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
        keys={['mod', 'K']}
      />
      <p className="text-caption text-ink-2">
        {searched === null ? 'Nothing searched yet.' : `Searched for “${searched}”.`}
      </p>
    </div>
  )
}

export default function SearchKeysDemo() {
  return (
    <>
      <Case
        title="Searched on Enter, brought into focus by its keys"
        note="Mod+K anywhere on the page puts the focus in it; its keys are shown while it is empty and has no focus."
      >
        <OnEnter />
      </Case>
      <Case title="With its keys, and something typed" note="The keys give way to what is typed.">
        <Plain initial="" keys={['mod', 'F']} />
        <Plain initial="field" keys={['mod', 'F']} />
      </Case>
    </>
  )
}

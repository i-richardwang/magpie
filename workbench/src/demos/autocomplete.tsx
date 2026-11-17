import { useEffect, useRef, useState } from 'react'

import type { AutocompleteOption } from '../../../registry/ui/contract/autocomplete'
import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Autocomplete'
export const group = 'Forms'

const SUBJECTS: ReadonlyArray<AutocompleteOption> = [
  { value: 'Weekly numbers' },
  { value: 'Weekly numbers for Design' },
  { value: 'Weekly numbers for Sales' },
  { value: 'Monthly review' },
  { value: 'Quarterly revenue' },
  {
    value: 'Quarterly revenue by region, team and product line, with forecasts for the next two quarters',
  },
]

const TEAMS: ReadonlyArray<AutocompleteOption> = [
  { value: 'design@example.com', label: 'Design · design@example.com' },
  { value: 'sales@example.com', label: 'Sales · sales@example.com' },
  { value: 'finance@example.com', label: 'Finance · finance@example.com' },
]

const suggest = (from: ReadonlyArray<AutocompleteOption>, text: string) =>
  text.trim() === ''
    ? []
    : from.filter((option) => (option.label ?? option.value).toLowerCase().includes(text.trim().toLowerCase()))

/** Suggestions for what is typed, answered after `delay` as a server would, the last text typed winning. */
function useSuggestions(from: ReadonlyArray<AutocompleteOption>, delay: number) {
  const [text, setText] = useState('')
  const [options, setOptions] = useState<ReadonlyArray<AutocompleteOption>>([])
  const [searching, setSearching] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const change = (next: string) => {
    setText(next)
    clearTimeout(timer.current)
    if (delay === 0) {
      setOptions(suggest(from, next))
      return
    }
    setSearching(next.trim() !== '')
    timer.current = setTimeout(() => {
      setOptions(suggest(from, next))
      setSearching(false)
    }, delay)
  }
  return { text, change, options, searching }
}

export default function AutocompleteDemo({ ui }: { ui: Style }) {
  const subject = useSuggestions(SUBJECTS, 0)
  const slow = useSuggestions(SUBJECTS, 800)
  const recipient = useSuggestions(TEAMS, 0)
  const required = useSuggestions(SUBJECTS, 0)
  const narrow = useSuggestions(SUBJECTS, 0)
  return (
    <>
      <Case
        title="Suggestions"
        note="The text is the value, whatever is typed; a suggestion only fills it in. Try “weekly”."
        layout="stack"
      >
        <ui.Field label="Subject" hint="Type your own, or take a suggestion.">
          <ui.Autocomplete
            className="max-w-sm"
            placeholder="Weekly numbers"
            options={subject.options}
            value={subject.text}
            onValueChange={subject.change}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: “{subject.text}”</p>
      </Case>
      <Case
        title="Searching, and nothing found"
        note="Each search takes 0.8s; type “zz” to see the empty line."
        layout="stack"
      >
        <ui.Field label="Subject">
          <ui.Autocomplete
            className="max-w-sm"
            placeholder="Search past subjects"
            options={slow.options}
            searching={slow.searching}
            empty="No past subject matches."
            value={slow.text}
            onValueChange={slow.change}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">
          Value: “{slow.text}” · {slow.searching ? 'searching' : `${slow.options.length} suggestions`}
        </p>
      </Case>
      <Case
        title="Listed by a label of its own, named by aria-label alone"
        note="Try “sales”: the field is filled with the address."
      >
        <ui.Autocomplete
          aria-label="Send to"
          className="w-72"
          placeholder="Team or address"
          options={recipient.options}
          value={recipient.text}
          onValueChange={recipient.change}
        />
        <p className="text-caption text-ink-2">Value: “{recipient.text}”</p>
      </Case>
      <Case title="Holding its own text" layout="stack">
        <ui.Field label="Subject" hint="Uncontrolled, with a default and no suggestions.">
          <ui.Autocomplete className="max-w-sm" defaultValue="Monthly review" options={[]} />
        </ui.Field>
      </Case>
      <Case title="Disabled" layout="stack">
        <ui.Field label="Subject">
          <ui.Autocomplete className="max-w-sm" disabled defaultValue="Weekly numbers" options={SUBJECTS} />
        </ui.Field>
        <ui.Field label="Subject">
          <ui.Autocomplete className="max-w-sm" disabled placeholder="Weekly numbers" options={SUBJECTS} />
        </ui.Field>
      </Case>
      <Case title="Invalid" note="The error stands while the subject is empty." layout="stack">
        <ui.Field label="Subject" error={required.text.trim() === '' && 'A report needs a subject.'}>
          <ui.Autocomplete
            className="max-w-sm"
            options={required.options}
            value={required.text}
            onValueChange={required.change}
          />
        </ui.Field>
      </Case>
      <Case title="A long suggestion in a narrow field" note="Type “quarterly”.">
        <ui.Autocomplete
          aria-label="Subject"
          className="w-56"
          options={narrow.options}
          value={narrow.text}
          onValueChange={narrow.change}
        />
      </Case>
    </>
  )
}

import type { AutocompleteOption } from '../../../registry/ui/contract/autocomplete'
import type { Style } from '../../../styles'
import { Case, useSlowSearch } from '../demo'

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

/** What a text suggests of `from`: those that hold it, and nothing for no text. */
const suggestions = (from: ReadonlyArray<AutocompleteOption>) => (text: string) =>
  text.trim() === ''
    ? []
    : from.filter((option) => (option.label ?? option.value).toLowerCase().includes(text.trim().toLowerCase()))

export default function AutocompleteDemo({ ui }: { ui: Style }) {
  const subject = useSlowSearch(suggestions(SUBJECTS), 0)
  const slow = useSlowSearch(suggestions(SUBJECTS), 800)
  const recipient = useSlowSearch(suggestions(TEAMS), 0)
  const required = useSlowSearch(suggestions(SUBJECTS), 0)
  const narrow = useSlowSearch(suggestions(SUBJECTS), 0)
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
            options={subject.found}
            value={subject.term}
            onValueChange={subject.search}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">Value: “{subject.term}”</p>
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
            options={slow.found}
            searching={slow.searching}
            empty="No past subject matches."
            value={slow.term}
            onValueChange={slow.search}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">
          Value: “{slow.term}” · {slow.searching ? 'searching' : `${slow.found.length} suggestions`}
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
          options={recipient.found}
          value={recipient.term}
          onValueChange={recipient.search}
        />
        <p className="text-caption text-ink-2">Value: “{recipient.term}”</p>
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
        <ui.Field label="Subject" error={required.term.trim() === '' && 'A report needs a subject.'}>
          <ui.Autocomplete
            className="max-w-sm"
            options={required.found}
            value={required.term}
            onValueChange={required.search}
          />
        </ui.Field>
      </Case>
      <Case title="A long suggestion in a narrow field" note="Type “quarterly”.">
        <ui.Autocomplete
          aria-label="Subject"
          className="w-56"
          options={narrow.found}
          value={narrow.term}
          onValueChange={narrow.search}
        />
      </Case>
    </>
  )
}

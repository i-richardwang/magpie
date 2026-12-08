import { useState } from 'react'

import type { AutocompleteOption } from '../../../registry/ui/contract/autocomplete'
import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon, useSlowSearch } from '../demo'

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

/** A page of text, as an app's icon draws one. */
const Page = () => (
  <Icon
    strokeLinejoin="round"
    d="M20 11a3 3 0 0 0-3-3h-.6c-.37 0-.56 0-.71-.03a2 2 0 0 1-1.66-1.66C14 6.16 14 5.97 14 5.6V5a3 3 0 0 0-3-3M8 13h8m-8 4h5m7-7v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h4a8 8 0 0 1 8 8Z"
  />
)

const FILES: ReadonlyArray<AutocompleteOption> = [
  { value: 'Weekly numbers.pdf', detail: 'Library · PDF', icon: <Page /> },
  { value: 'Weekly numbers, draft.docx', detail: 'This chat · Word', icon: <Page /> },
  { value: 'Monthly review.xlsx', detail: 'Library · Spreadsheet', icon: <Page /> },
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
  const file = useSlowSearch(suggestions(FILES), 0)
  const loose = useSlowSearch(suggestions(SUBJECTS), 0)
  const [searching, setSearching] = useState(false)
  return (
    <>
      <Case
        title="Suggestions"
        note="The text is the value, whatever is typed; a suggestion only fills it in. Try “weekly”: the first suggestion is lit as the list opens, and Enter takes it; Escape shuts the list and keeps what was typed."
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
        title="Suggestions under a heading, with an icon and a line"
        note="Try “weekly”: the list headed by what its suggestions are, each led by what kind of thing it is, with where it is from under it."
        layout="stack"
      >
        <ui.Field label="Attach">
          <ui.Autocomplete
            className="max-w-sm"
            placeholder="A file’s name"
            heading="Files"
            options={file.found}
            value={file.term}
            onValueChange={file.search}
          />
        </ui.Field>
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
        title="Given no width"
        note="Type, then tick Searching: it keeps its width as the button that empties it and the sign of work come and go."
      >
        <ui.Autocomplete
          aria-label="Subject"
          placeholder="Weekly numbers"
          options={loose.found}
          searching={searching}
          value={loose.term}
          onValueChange={loose.search}
        />
        <ui.Checkbox checked={searching} onCheckedChange={setSearching}>
          Searching
        </ui.Checkbox>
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
      <Case
        title="A long suggestion and a long placeholder in a narrow field"
        note="Type “quarterly”. The placeholder is cut with an ellipsis, whether or not the field has the focus."
      >
        <ui.Autocomplete
          aria-label="Subject"
          className="w-56"
          placeholder="The subject of a past report, or a new one"
          options={narrow.found}
          value={narrow.term}
          onValueChange={narrow.search}
        />
      </Case>
    </>
  )
}

import { useState } from 'react'

import type { ComboboxOption } from '../../../registry/ui/contract/combobox'
import type { Style } from '../../../registry/ui/contract/components'
import { Case, useSlowSearch } from '../demo'

export const title = 'Combobox'
export const group = 'Forms'

const PEOPLE: ReadonlyArray<ComboboxOption> = [
  { value: 'ada', label: 'Ada Lin', detail: 'Design' },
  { value: 'sam', label: 'Sam Reyes', detail: 'Sales' },
  { value: 'kim', label: 'Kim Osei', detail: 'Finance' },
  { value: 'lea', label: 'Lea Novak', detail: 'Design' },
  { value: 'omar', label: 'Omar Haddad', detail: 'Sales' },
  {
    value: 'max',
    label: 'Maximiliana Oyelaran-Featherstonehaugh',
    detail: 'Regional Operations, Planning and Forecasting, Lagos office',
  },
]

const matching = (term: string) =>
  PEOPLE.filter((person) => person.label.toLowerCase().includes(term.trim().toLowerCase()))

export default function ComboboxDemo({ ui }: { ui: Style }) {
  const slow = useSlowSearch(matching, 800)
  const [owner, setOwner] = useState<ComboboxOption | null>(null)
  const quick = useSlowSearch(matching, 0)
  const [reviewer, setReviewer] = useState<ComboboxOption | null>(PEOPLE[1] ?? null)
  const named = useSlowSearch(matching, 0)
  const [assignee, setAssignee] = useState<ComboboxOption | null>(null)
  const required = useSlowSearch(matching, 0)
  const [approver, setApprover] = useState<ComboboxOption | null>(null)
  const narrow = useSlowSearch(matching, 0)
  const [lead, setLead] = useState<ComboboxOption | null>(PEOPLE[5] ?? null)
  const deputies = useSlowSearch(matching, 0)
  const [deputy, setDeputy] = useState<ComboboxOption | null>(null)
  return (
    <>
      <Case
        title="Searched by its owner, slowly"
        note="Each search takes 0.8s: while it is out the list says it is searching. Type “zz” into the search to see the empty line."
        layout="stack"
      >
        <ui.Field label="Owner" hint="Anyone in the company.">
          <ui.Combobox
            className="max-w-64"
            placeholder="Choose someone"
            searchPlaceholder="Search people"
            options={slow.found}
            searching={slow.searching}
            onTermChange={slow.search}
            value={owner}
            onValueChange={setOwner}
            empty="No one by that name."
          />
        </ui.Field>
        <p className="text-caption text-ink-2">
          Chosen: {owner?.label ?? 'nothing'} · {slow.searching ? 'searching' : `${slow.found.length} found`}
        </p>
      </Case>
      <Case
        title="Chosen, and clearable"
        note="The cross empties the choice; so do Backspace and Delete on the trigger."
        layout="stack"
      >
        <ui.Field label="Reviewer">
          <ui.Combobox
            className="max-w-64"
            clearable
            placeholder="Choose someone"
            searchPlaceholder="Search people"
            options={quick.found}
            onTermChange={quick.search}
            value={reviewer}
            onValueChange={setReviewer}
            empty="No one by that name."
          />
        </ui.Field>
        <p className="text-caption text-ink-2">Chosen: {reviewer?.label ?? 'nothing'}</p>
      </Case>
      <Case title="Named by aria-label alone">
        <ui.Combobox
          aria-label="Assign to"
          className="w-64"
          placeholder="Unassigned"
          searchPlaceholder="Search people"
          options={named.found}
          onTermChange={named.search}
          value={assignee}
          onValueChange={setAssignee}
          empty="No one by that name."
        />
      </Case>
      <Case title="Disabled" layout="stack">
        <ui.Field label="Owner" hint="Only an administrator can change the owner.">
          <ui.Combobox
            className="max-w-64"
            disabled
            options={PEOPLE}
            onTermChange={() => {}}
            value={PEOPLE[0] ?? null}
            onValueChange={() => {}}
            empty="No one by that name."
          />
        </ui.Field>
        <ui.Field label="Reviewer">
          <ui.Combobox
            className="max-w-64"
            disabled
            placeholder="Choose someone"
            searchPlaceholder="Search people"
            options={PEOPLE}
            onTermChange={() => {}}
            value={null}
            onValueChange={() => {}}
            empty="No one by that name."
          />
        </ui.Field>
      </Case>
      <Case title="Invalid" note="The error stands until someone is chosen." layout="stack">
        <ui.Field label="Approver" error={approver === null && 'A report needs an approver before it is sent.'}>
          <ui.Combobox
            className="max-w-64"
            clearable
            placeholder="Choose someone"
            searchPlaceholder="Search people"
            options={required.found}
            onTermChange={required.search}
            value={approver}
            onValueChange={setApprover}
            empty="No one by that name."
          />
        </ui.Field>
      </Case>
      <Case
        title="A long name and a long placeholder in a narrow field"
        note="Chosen, cut before the cross that empties it, and in the list with its detail; the placeholder cut at the chevron, and the search's in the list with an ellipsis at its end, as the search has the focus."
      >
        <ui.Combobox
          aria-label="Lead"
          className="w-56"
          clearable
          options={narrow.found}
          onTermChange={narrow.search}
          value={lead}
          onValueChange={setLead}
          empty="No one by that name."
        />
        <ui.Combobox
          aria-label="Deputy"
          className="w-56"
          placeholder="Choose who stands in while the lead is away"
          searchPlaceholder="Search everyone in the company by name"
          options={deputies.found}
          onTermChange={deputies.search}
          value={deputy}
          onValueChange={setDeputy}
          empty="No one by that name."
        />
      </Case>
    </>
  )
}

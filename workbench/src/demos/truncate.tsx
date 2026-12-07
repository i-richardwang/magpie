import { useState } from 'react'

import type { ComboboxOption } from '../../../registry/ui/contract/combobox'
import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon } from '../demo'
import { Wordmark } from '../frame'

export const title = 'Truncate'
export const group = 'Data'

/** A name in Latin letters, forty-eight characters long. */
const LATIN = 'Bartholomew Alexander Fitzwilliam-Montgomery III'
/** A name in Chinese, fifteen characters long. */
const CJK = '欧阳明远司马长风诸葛云帆上官燕'

const PEOPLE: ComboboxOption[] = [
  { value: 'latin', label: LATIN },
  { value: 'cjk', label: CJK },
  { value: 'short', label: 'Ada Lin' },
]

const PlaceGlyph = () => <Icon d="M4 4h16v16H4zM4 9h16" />

/** A narrow column, as a form's or a side panel's at a phone's width. */
function Narrow({ children }: { children: React.ReactNode }) {
  return <div className="grid w-60 max-w-full grid-cols-[minmax(0,1fr)] gap-3">{children}</div>
}

/** Names and titles: whole, over as many lines as they take. */
function Whole({ ui }: { ui: Style }) {
  return (
    <Narrow>
      <ui.Checkbox>{LATIN}</ui.Checkbox>
      <ui.Checkbox>{CJK}</ui.Checkbox>
      <ui.Section title="People">
        <ui.RowList>
          <ui.Row label={LATIN}>Owner of the weekly numbers since the spring</ui.Row>
          <ui.Row label={CJK}>2026-12-03</ui.Row>
        </ui.RowList>
      </ui.Section>
    </Narrow>
  )
}

/** Names heading a row: whole, with five characters' room kept for them; their quiet line is cut. */
function Panel({ ui }: { ui: Style }) {
  return (
    <div className="w-60 max-w-full rounded-lg border border-line bg-page">
      <ui.PaneList aria-label="Readers">
        {[LATIN, CJK].map((name) => (
          <ui.PaneItem key={name} avatar={<ui.Avatar name={name} />} title={name} description={`${name}, editor`}>
            1,240 pages
          </ui.PaneItem>
        ))}
      </ui.PaneList>
    </div>
  )
}

/** A frame with long places and a long name signed in, its sidebar at its own width. */
function Frame({ ui }: { ui: Style }) {
  return (
    <ui.AppShell
      className="h-110"
      sidebar={
        <ui.Sidebar
          logo={<Wordmark />}
          account={
            <ui.SidebarAccount name={LATIN} detail={`${CJK} · Editor`}>
              <ui.MenuItem>Sign out</ui.MenuItem>
            </ui.SidebarAccount>
          }
        >
          <ui.NavLink icon={<PlaceGlyph />} href="#/truncate">
            {LATIN}
          </ui.NavLink>
          <ui.NavLink icon={<PlaceGlyph />} href="#/truncate">
            {CJK}
          </ui.NavLink>
          <ui.NavLink icon={<PlaceGlyph />} href="#/truncate">
            Reports
          </ui.NavLink>
        </ui.Sidebar>
      }
    >
      <ui.Page title={LATIN}>
        <ui.Section title={CJK}>
          <ui.SectionEmpty>Nothing here yet.</ui.SectionEmpty>
        </ui.Section>
      </ui.Page>
    </ui.AppShell>
  )
}

/** Choices shown in their triggers, which cut a long one and show it whole on demand. */
function Triggers({ ui }: { ui: Style }) {
  const [owner, setOwner] = useState('latin')
  const [reviewer, setReviewer] = useState<ComboboxOption | null>(PEOPLE[1] ?? null)
  return (
    <Narrow>
      <ui.Select
        aria-label="Owner"
        value={owner}
        onValueChange={setOwner}
        options={PEOPLE.map(({ value, label }) => ({ value, label }))}
      />
      <ui.Combobox
        aria-label="Reviewer"
        empty="No one by that name"
        options={PEOPLE}
        value={reviewer}
        onValueChange={setReviewer}
        onTermChange={() => {}}
      />
      <ui.DatePicker aria-label="Due" placeholder={`Due for ${CJK}`} />
    </Narrow>
  )
}

/** A legend's entries in a column too narrow for their names, the first picking its series out. */
function Series({ ui }: { ui: Style }) {
  const [picked, setPicked] = useState(false)
  return (
    <div className="w-60 max-w-full">
      <ui.Legend aria-label="Owners">
        <ui.LegendItem
          color="var(--color-chart-1)"
          label={LATIN}
          value="1,240"
          pressed={picked}
          onPressedChange={setPicked}
        />
        <ui.LegendItem color="var(--color-chart-2)" label={CJK} value="860" />
      </ui.Legend>
    </div>
  )
}

/** Cards whose titles run past two lines. */
function Cards({ ui }: { ui: Style }) {
  return (
    <ui.CardGrid aria-label="Reports">
      <ui.Card
        title={<ui.CardLink href="#/truncate">{`${LATIN}’s quarterly revenue by region and plan`}</ui.CardLink>}
        description={`${CJK}的季度报告，按地区与方案分列，附上一年同期数字以便比较。`}
      >
        Edited today
      </ui.Card>
      <ui.Card title={`${CJK}的季度报告，按地区与方案分列`} description={LATIN}>
        Edited yesterday
      </ui.Card>
    </ui.CardGrid>
  )
}

/** A choice of a few on a track narrower than their labels. */
function Track({ ui }: { ui: Style }) {
  const [shown, setShown] = useState('latin')
  return (
    <div className="w-72 max-w-full">
      <ui.Segmented
        aria-label="Shown"
        block
        value={shown}
        onValueChange={setShown}
        options={[
          { value: 'latin', label: LATIN },
          { value: 'cjk', label: CJK },
          { value: 'all', label: 'All' },
        ]}
      />
    </div>
  )
}

export default function TruncateDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Names and labels, whole"
        note="A choice’s label and a fact’s name wrap over as many lines as they take, rather than lose any of themselves. In a column too narrow for a fact’s name and what it is side by side, what it is goes under the name."
        layout="stack"
      >
        <Whole ui={ui} />
      </Case>
      <Case
        title="A name heading a row"
        note="The name wraps and keeps five characters’ room; what stands beside it gives way first. Its quiet line is cut, and shown whole under the pointer."
        layout="stack"
      >
        <Panel ui={ui} />
      </Case>
      <Case
        title="Places, the one signed in, and the page’s title"
        note="A place’s name, the account’s name and its detail are cut on their line, and shown whole as the pointer rests on them or as the place or the account takes the keyboard’s focus. The page’s title and the section’s are whole."
        layout="wide"
      >
        <Frame ui={ui} />
      </Case>
      <Case
        title="A choice in its trigger"
        note="The choice made, or what stands for it, is cut where the trigger is too narrow, and shown whole as the trigger takes the keyboard’s focus or the pointer rests on it. A choice that fits shows nothing more."
        layout="stack"
      >
        <Triggers ui={ui} />
      </Case>
      <Case
        title="A legend’s names"
        note="An entry that picks its series out shows its name whole as it takes the keyboard’s focus; one that only names its series, under the pointer."
        layout="stack"
      >
        <Series ui={ui} />
      </Case>
      <Case
        title="A card’s title and quiet line"
        note="A title is cut after two lines, a quiet line after its own: each shown whole under the pointer, and a title that opens its card’s page as the link takes the keyboard’s focus."
        layout="wide"
      >
        <Cards ui={ui} />
      </Case>
      <Case
        title="A segment’s label"
        note="A track is never wider than what holds it. A label longer than its share is cut, and shown whole as its option takes the keyboard’s focus or the pointer rests on it."
        layout="stack"
      >
        <Track ui={ui} />
      </Case>
    </>
  )
}

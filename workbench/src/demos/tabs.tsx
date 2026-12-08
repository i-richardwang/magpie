import { Link, useLocation } from '@tanstack/react-router'
import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon } from '../demo'

export const title = 'Tabs'
export const group = 'Data'

/** An icon before a tab's words, 14px wherever the style does not size it. */
const Glyph = ({ d }: { d: string }) => <Icon d={d} width="14" height="14" strokeLinejoin="round" />

const VIEWS = [
  {
    value: 'sent',
    label: 'Sent',
    icon: 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z',
    body: '128 reports went out this month, to 1,204 readers.',
  },
  {
    value: 'scheduled',
    label: 'Scheduled',
    icon: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    body: 'Weekly numbers goes out on Monday at 09:00.',
  },
  {
    value: 'drafts',
    label: 'Drafts',
    icon: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z',
    body: 'Ada Lin has two drafts open.',
  },
] as const

const TEAMS = ['Overview', 'Design', 'Sales', 'Finance', 'Support', 'People', 'Marketing', 'Legal', 'Operations']

const REPORTS = [
  { value: 'revenue', label: 'Quarterly revenue by region', icon: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { value: 'retention', label: 'Customer retention', icon: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z' },
  { value: 'backlog', label: 'Support backlog awaiting a reply', icon: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z' },
] as const

function Panels({ ui }: { ui: Style }) {
  const [view, setView] = useState('sent')
  return (
    <>
      <ui.Tabs value={view} onValueChange={setView}>
        <ui.TabsList aria-label="Reports">
          {VIEWS.map((each) => (
            <ui.Tab key={each.value} value={each.value}>
              <Glyph d={each.icon} />
              {each.label}
            </ui.Tab>
          ))}
        </ui.TabsList>
        {VIEWS.map((each) => (
          <ui.TabsPanel key={each.value} value={each.value} className="pt-4">
            <p className="text-ink">{each.body}</p>
          </ui.TabsPanel>
        ))}
      </ui.Tabs>
      <p className="text-caption text-ink-2">Selected: {view}</p>
    </>
  )
}

/**
 * Tabs over the workbench's own pages, as tabs over an app's sub-pages are: the selected tab
 * is the address in view, read from the router, and each is the router's link, or a plain one.
 */
function Links({ ui }: { ui: Style }) {
  const { pathname } = useLocation()
  return (
    <>
      <ui.Tabs value={pathname}>
        <ui.TabsList aria-label="Data components">
          <ui.TabLink value="/tabs" render={<Link to="/$demo" params={{ demo: 'tabs' }} />}>
            Tabs
          </ui.TabLink>
          <ui.TabLink value="/table" render={<Link to="/$demo" params={{ demo: 'table' }} />}>
            Table
          </ui.TabLink>
          <ui.TabLink value="/pagination" href="#/pagination">
            Pagination
          </ui.TabLink>
        </ui.TabsList>
      </ui.Tabs>
      <p className="text-caption text-ink-2">
        Address: {pathname}. Tabs and Table are the router's links; Pagination is a plain one.
      </p>
    </>
  )
}

export default function TabsDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="With panels, an icon before each tab's words"
        note="Tab lands on the selected tab; the arrow keys move between tabs; Enter or Space selects."
        layout="stack"
      >
        <Panels ui={ui} />
      </Case>
      <Case
        title="A disabled tab"
        note="It is shown and reached by the arrow keys, so it is found and read, and cannot be selected."
        layout="stack"
      >
        <ui.Tabs defaultValue="sent">
          <ui.TabsList aria-label="Reports">
            <ui.Tab value="sent">Sent</ui.Tab>
            <ui.Tab value="archived" disabled>
              Archived
            </ui.Tab>
            <ui.Tab value="drafts">Drafts</ui.Tab>
          </ui.TabsList>
          <ui.TabsPanel value="sent" className="pt-4">
            Reports that went out.
          </ui.TabsPanel>
          <ui.TabsPanel value="archived" className="pt-4">
            Reports put away.
          </ui.TabsPanel>
          <ui.TabsPanel value="drafts" className="pt-4">
            Reports not yet sent.
          </ui.TabsPanel>
        </ui.Tabs>
      </Case>
      <Case
        title="Selected as the arrow keys move"
        note="With activateOnFocus, reaching a tab selects it."
        layout="stack"
      >
        <ui.Tabs defaultValue="design">
          <ui.TabsList aria-label="Teams" activateOnFocus>
            <ui.Tab value="design">Design</ui.Tab>
            <ui.Tab value="sales">Sales</ui.Tab>
            <ui.Tab value="finance">Finance</ui.Tab>
          </ui.TabsList>
          <ui.TabsPanel value="design" className="pt-4">
            Kim Osei leads Design.
          </ui.TabsPanel>
          <ui.TabsPanel value="sales" className="pt-4">
            Sam Reyes leads Sales.
          </ui.TabsPanel>
          <ui.TabsPanel value="finance" className="pt-4">
            Ada Lin leads Finance.
          </ui.TabsPanel>
        </ui.Tabs>
      </Case>
      <Case title="Tabs that are links" layout="stack">
        <Links ui={ui} />
      </Case>
      <Case
        title="Two short tabs"
        note="With all the room they want: each whole, the track as wide as they are."
        layout="stack"
      >
        <ui.Tabs defaultValue="list">
          <ui.TabsList aria-label="Places">
            <ui.Tab value="list">List</ui.Tab>
            <ui.Tab value="map">Map</ui.Tab>
          </ui.TabsList>
          <ui.TabsPanel value="list" className="pt-4">
            Twelve offices, by name.
          </ui.TabsPanel>
          <ui.TabsPanel value="map" className="pt-4">
            Twelve offices, where they stand.
          </ui.TabsPanel>
        </ui.Tabs>
      </Case>
      <Case
        title="More tabs than fit"
        note="Nine teams in a column narrower than they are, to show how each style lets the row overflow."
        layout="stack"
      >
        <ui.Tabs defaultValue="Overview">
          <ui.TabsList aria-label="Teams">
            {TEAMS.map((team) => (
              <ui.Tab key={team} value={team}>
                {team}
              </ui.Tab>
            ))}
          </ui.TabsList>
          {TEAMS.map((team) => (
            <ui.TabsPanel key={team} value={team} className="pt-4">
              Reports for {team}.
            </ui.TabsPanel>
          ))}
        </ui.Tabs>
      </Case>
      <Case
        title="Long names in a narrow column"
        note="Three tabs, each with an icon, in a column narrower than the last, the longest, which is cut there and shown whole on demand; it is the one selected."
        layout="stack"
      >
        <div className="w-60">
          <ui.Tabs defaultValue="backlog">
            <ui.TabsList aria-label="Reports">
              {REPORTS.map((each) => (
                <ui.Tab key={each.value} value={each.value}>
                  <Glyph d={each.icon} />
                  {each.label}
                </ui.Tab>
              ))}
            </ui.TabsList>
            {REPORTS.map((each) => (
              <ui.TabsPanel key={each.value} value={each.value} className="pt-4">
                {each.label}.
              </ui.TabsPanel>
            ))}
          </ui.Tabs>
        </div>
      </Case>
    </>
  )
}

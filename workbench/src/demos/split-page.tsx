import { Link } from '@tanstack/react-router'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'
import { Frame, PAGES, Wordmark } from '../frame'

export const title = 'SplitPage'
export const group = 'Layout'

/** The app's frame round a page in two panels. */
function Framed({ ui, children }: { ui: Style; children: React.ReactNode }) {
  return (
    <ui.AppShell
      className="h-200"
      sidebar={
        <ui.Sidebar logo={<Wordmark />}>
          {PAGES.map((page) => (
            <ui.NavLink key={page.to} icon={page.icon} render={<Link to={page.to} />}>
              {page.label}
            </ui.NavLink>
          ))}
        </ui.Sidebar>
      }
    >
      {children}
    </ui.AppShell>
  )
}

const DRAFTS = ['Spring catalogue', 'Quarterly letter', 'Field notes', 'Opening remarks', 'Style sheet']

/** Enough readers that the side panel scrolls by itself. */
const READERS = [
  { name: 'Morgan Hale', papers: 12 },
  { name: 'Casey Brook', papers: 8 },
  { name: 'Robin Vale', papers: 7 },
  { name: 'Jordan Ash', papers: 5 },
  { name: 'Avery Stone', papers: 4 },
  { name: 'Quinn Marsh', papers: 3 },
  { name: 'Riley Fenn', papers: 2 },
  { name: 'Emery Lake', papers: 1 },
]

function Split({ ui }: { ui: Style }) {
  return (
    <Framed ui={ui}>
      <ui.SplitPage
        main={{
          title: 'Library',
          actions: <ui.Button size="sm">Newest</ui.Button>,
          children: (
            <ui.CardGrid>
              {DRAFTS.map((name) => (
                <ui.Card key={name} title={name} description="Two chapters, eleven pages.">
                  <p className="text-caption text-ink-2">Edited this week</p>
                </ui.Card>
              ))}
            </ui.CardGrid>
          ),
        }}
        side={{
          title: 'Readers',
          actions: <span className="text-caption text-ink-2">This week</span>,
          children: (
            <ui.PaneList>
              {READERS.map((reader) => (
                <ui.PaneItem key={reader.name} title={reader.name} description={`${reader.papers} papers`} />
              ))}
            </ui.PaneList>
          ),
        }}
      />
    </Framed>
  )
}

function SplitEmpty({ ui }: { ui: Style }) {
  return (
    <Framed ui={ui}>
      <ui.SplitPage
        main={{ title: 'Library', children: <ui.PanelEmpty>Nothing is in the library yet.</ui.PanelEmpty> }}
        side={{ title: 'Readers', children: <ui.PanelEmpty>No one has read anything yet.</ui.PanelEmpty> }}
      />
    </Framed>
  )
}

export default function SplitPageDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="In two panels"
        note="Each with its own header and its own scroll; until the window is wide enough for both, the side one under the main one."
        layout="wide"
      >
        <div className="relative overflow-hidden rounded-md">
          <Frame initial="/library" shell={() => <Split ui={ui} />} />
        </div>
      </Case>
      <Case title="In two panels, with nothing in them" layout="wide">
        <div className="relative overflow-hidden rounded-md">
          <Frame initial="/library" shell={() => <SplitEmpty ui={ui} />} />
        </div>
      </Case>
    </>
  )
}

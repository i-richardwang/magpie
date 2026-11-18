import { Link } from '@tanstack/react-router'

import { Button } from '../../../../registry/ui/laper/button'
import { PanelEmpty, SplitPage } from '../../../../registry/ui/laper/page'
import { PaneItem, PaneList } from '../../../../registry/ui/laper/pane-list'
import { Paper, PaperGrid } from '../../../../registry/ui/laper/paper'
import { AppShell, NavLink, Sidebar } from '../../../../registry/ui/laper/shell'
import { Case } from '../../demo'
import { Frame, PAGES, Wordmark } from '../../frame'

export const title = 'Split page'

/** The app's frame round a page in two panels. */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      className="h-200"
      sidebar={
        <Sidebar logo={<Wordmark />}>
          {PAGES.map((page) => (
            <NavLink key={page.to} icon={page.icon} render={<Link to={page.to} />}>
              {page.label}
            </NavLink>
          ))}
        </Sidebar>
      }
    >
      {children}
    </AppShell>
  )
}

const DRAFTS = ['Spring catalogue', 'Quarterly letter', 'Field notes', 'Opening remarks', 'Style sheet']

function Split() {
  return (
    <Shell>
      <SplitPage
        main={{
          title: 'Library',
          actions: <Button variant="pill">Newest</Button>,
          children: (
            <PaperGrid>
              {DRAFTS.map((name, index) => (
                <Paper key={name} index={index} title={name} description="Edited this week">
                  <p className="text-caption text-ink-2">Two chapters, eleven pages.</p>
                </Paper>
              ))}
            </PaperGrid>
          ),
        }}
        side={{
          title: 'Readers',
          children: (
            <PaneList>
              <PaneItem index={0} title="Morgan Hale" description="12 papers" />
              <PaneItem index={1} title="Casey Brook" description="8 papers" />
            </PaneList>
          ),
        }}
      />
    </Shell>
  )
}

function SplitEmpty() {
  return (
    <Shell>
      <SplitPage
        main={{ title: 'Library', children: <PanelEmpty>Nothing is in the library yet.</PanelEmpty> }}
        side={{ title: 'Readers', children: <PanelEmpty>No one has read anything yet.</PanelEmpty> }}
      />
    </Shell>
  )
}

export default function SplitPageDemo() {
  return (
    <>
      <Case
        title="In two panels"
        note="Each with its own header and its own scroll; stacked, the side one under the main one, until the window is wide enough for both."
        layout="wide"
      >
        <div className="relative overflow-hidden rounded-md">
          <Frame initial="/library" shell={Split} />
        </div>
      </Case>
      <Case title="In two panels, with nothing in them" layout="wide">
        <div className="relative overflow-hidden rounded-md">
          <Frame initial="/library" shell={SplitEmpty} />
        </div>
      </Case>
    </>
  )
}

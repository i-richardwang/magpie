import { Button } from '../../../../registry/ui/laper/button'
import { Page, PanelEmpty, SplitPage } from '../../../../registry/ui/laper/page'
import { PaneItem, PaneList } from '../../../../registry/ui/laper/pane-list'
import { Paper, PaperGrid } from '../../../../registry/ui/laper/paper'
import { NavLink, Sidebar } from '../../../../registry/ui/laper/sidebar'
import { Case, Icon } from '../../demo'
import { Frame, PAGES, useFramePath, Wordmark } from './parts/frame'

export const title = 'Page'

/** The app's frame: the sidebar on the canvas, and beside it the room a page draws its panel in. */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-200 overflow-hidden rounded-md bg-canvas">
      <Sidebar logo={<Wordmark />}>
        {PAGES.map((page) => (
          <NavLink key={page.to} to={page.to} icon={page.icon}>
            {page.label}
          </NavLink>
        ))}
      </Sidebar>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col py-2 pr-2">{children}</div>
    </div>
  )
}

const Monitor = () => <Icon d="M3 4h18v12H3zM8 20h8M12 16v4" />

function Pills() {
  return (
    <>
      <Button variant="pill">120</Button>
      <Button variant="pill" icon={<Monitor />}>
        Desktop
      </Button>
    </>
  )
}

function OnePage() {
  const path = useFramePath()
  const page = PAGES.find((each) => each.to === path)
  return (
    <Shell>
      <Page title={page?.label ?? 'Overview'} actions={<Pills />}>
        <p className="text-caption text-ink-2">What the page holds, in its gutter.</p>
      </Page>
    </Shell>
  )
}

function WithSubpages() {
  return (
    <Shell>
      <Page
        title="Schedules"
        subpages={[
          { to: '/schedules', label: 'Runs' },
          { to: '/schedules/rules', label: 'Rules' },
          { to: '/schedules/history', label: 'History' },
        ]}
      >
        <p className="text-caption text-ink-2">What the sub-page holds.</p>
      </Page>
    </Shell>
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

export default function PageDemo() {
  return (
    <>
      <Case
        title="A page"
        note="Its title and the pills acting on it in one row, a line, and what it holds scrolling under it."
        layout="wide"
      >
        <Frame initial="/overview" shell={OnePage} />
      </Case>
      <Case title="With sub-pages" layout="wide">
        <Frame initial="/schedules" shell={WithSubpages} />
      </Case>
      <Case title="In two panels" layout="wide">
        <Frame initial="/library" shell={Split} />
      </Case>
      <Case title="In two panels, with nothing in them" layout="wide">
        <Frame initial="/library" shell={SplitEmpty} />
      </Case>
    </>
  )
}

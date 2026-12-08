import { Link } from '@tanstack/react-router'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'
import { AppFrame, AppWindow, PAGES, PageFrame } from '../frame'

export const title = 'SplitPage'
export const group = 'Layout'

const DRAFTS = ['Spring catalogue', 'Quarterly letter', 'Field notes', 'Opening remarks', 'Style sheet']

/** Enough readers that the side panel scrolls by itself where it stands under the main one. */
const READERS = [
  { name: 'Morgan Hale', papers: 12 },
  { name: 'Casey Brook', papers: 8 },
  { name: 'Robin Vale', papers: 7 },
  { name: 'Jordan Ash', papers: 5 },
  { name: 'Avery Stone', papers: 4 },
  { name: 'Quinn Marsh', papers: 3 },
  { name: 'Riley Fenn', papers: 2 },
  { name: 'Emery Lake', papers: 1 },
] as const

const papers = (count: number) => `${count} ${count === 1 ? 'paper' : 'papers'}`

function Split({ ui }: { ui: Style }) {
  return (
    <PageFrame ui={ui} className="h-200">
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
                <ui.PaneItem
                  key={reader.name}
                  title={<ui.PaneLink render={<Link to={readerPage(reader.name)} />}>{reader.name}</ui.PaneLink>}
                  description={papers(reader.papers)}
                />
              ))}
            </ui.PaneList>
          ),
        }}
      />
    </PageFrame>
  )
}

/** The page a reader's entry opens, where the frame starts on the first one's. */
const readerPage = (name: string) => `/readers/${name.toLowerCase().replaceAll(' ', '-')}`

/** Titles longer than their panels' headers hold beside the controls. */
function SplitLong({ ui }: { ui: Style }) {
  return (
    <PageFrame ui={ui} className="h-160">
      <ui.SplitPage
        main={{
          title: 'Drafts waiting for a second reader before the spring catalogue goes out',
          actions: (
            <>
              <ui.Button size="sm">Newest</ui.Button>
              <ui.Button size="sm" variant="primary">
                Assign readers
              </ui.Button>
            </>
          ),
          children: <ui.PanelEmpty>Nothing is waiting.</ui.PanelEmpty>,
        }}
        side={{
          title: 'Readers who opened a draft this week',
          actions: <ui.Button size="sm">All</ui.Button>,
          children: (
            <ui.PaneList>
              {READERS.slice(0, 3).map((reader) => (
                <ui.PaneItem key={reader.name} title={reader.name} description={papers(reader.papers)} />
              ))}
            </ui.PaneList>
          ),
        }}
      />
    </PageFrame>
  )
}

function SplitEmpty({ ui }: { ui: Style }) {
  return (
    <AppFrame ui={ui} className="h-200" pages={PAGES}>
      <ui.SplitPage
        main={{ title: 'Library', children: <ui.PanelEmpty>Nothing is in the library yet.</ui.PanelEmpty> }}
        side={{ title: 'Readers', children: <ui.PanelEmpty>No one has read anything yet.</ui.PanelEmpty> }}
      />
    </AppFrame>
  )
}

export default function SplitPageDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="In two panels"
        note="Each with its own header and its own scroll, side by side where the page is wide enough for both (here, the app's sidebar out of the way), and the side one under the main one where it is not."
        layout="wide"
      >
        <AppWindow initial={readerPage(READERS[0].name)} shell={() => <Split ui={ui} />} />
      </Case>
      <Case
        title="Long titles"
        note="Each title wraps whole, the controls going under it where they do not fit beside it."
        layout="wide"
      >
        <AppWindow initial="/library" shell={() => <SplitLong ui={ui} />} />
      </Case>
      <Case title="In two panels, with nothing in them" layout="wide">
        <AppWindow initial="/library" shell={() => <SplitEmpty ui={ui} />} />
      </Case>
    </>
  )
}

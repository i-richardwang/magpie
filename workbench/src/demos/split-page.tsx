import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'
import { AppFrame, AppWindow, PAGES } from '../frame'

export const title = 'SplitPage'
export const group = 'Layout'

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
    <AppFrame ui={ui} className="h-200" pages={PAGES}>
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
    </AppFrame>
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
        note="Each with its own header and its own scroll; until the window is wide enough for both, the side one under the main one."
        layout="wide"
      >
        <AppWindow initial="/library" shell={() => <Split ui={ui} />} />
      </Case>
      <Case title="In two panels, with nothing in them" layout="wide">
        <AppWindow initial="/library" shell={() => <SplitEmpty ui={ui} />} />
      </Case>
    </>
  )
}

import { Link } from '@tanstack/react-router'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon, Plus } from '../demo'
import { AppFrame, AppWindow, PAGES, useFramePath, Wordmark } from '../frame'

export const title = 'AppShell'
export const group = 'Layout'

const HelpGlyph = () => (
  <Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01" />
)
const SettingsGlyph = () => (
  <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
)

/** The page the frame is at, as its route would draw it. */
function Here({ ui }: { ui: Style }) {
  const path = useFramePath()
  const page = PAGES.find((each) => each.to === path)
  return (
    <ui.Page title={page?.label ?? 'Settings'} actions={<ui.Button size="sm">Refresh</ui.Button>}>
      <ui.Section title="Recent">
        <ui.SectionEmpty>Nothing here yet.</ui.SectionEmpty>
      </ui.Section>
    </ui.Page>
  )
}

/** An app's frame with every part it may have: a search, the places, a row that acts, the foot's rows and who is signed in. */
function Whole({ ui }: { ui: Style }) {
  return (
    <ui.AppShell
      className="h-150"
      sidebar={
        <ui.Sidebar
          logo={<Wordmark />}
          search={<ui.SidebarSearch label="Search" onClick={() => {}} />}
          foot={
            <>
              <ui.NavLink icon={<SettingsGlyph />} render={<Link to="/settings" />}>
                Settings
              </ui.NavLink>
              <ui.NavButton icon={<HelpGlyph />}>Help</ui.NavButton>
            </>
          }
          account={
            <ui.SidebarAccount name="Jordan Lee" detail="Editor">
              <ui.MenuLink render={<Link to="/settings" />} icon={<SettingsGlyph />}>
                Settings
              </ui.MenuLink>
              <ui.MenuSeparator />
              <ui.MenuItem>Sign out</ui.MenuItem>
            </ui.SidebarAccount>
          }
        >
          <ui.NavButton icon={<Plus />}>New draft</ui.NavButton>
          {PAGES.map((page) => (
            <ui.NavLink key={page.to} icon={page.icon} render={<Link to={page.to} />}>
              {page.label}
            </ui.NavLink>
          ))}
        </ui.Sidebar>
      }
    >
      <Here ui={ui} />
    </ui.AppShell>
  )
}

/** The fewest parts a frame has: a logo and its places. */
function Bare({ ui }: { ui: Style }) {
  return (
    <AppFrame ui={ui} className="h-110">
      <Here ui={ui} />
    </AppFrame>
  )
}

export default function AppShellDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Every part"
        note="Its own router, kept in memory: a place pressed is the page one is on. The sidebar's button folds it, and what it was left at holds for the next visit; on a narrow window, the bar's button opens the same places in a panel."
        layout="wide"
      >
        <AppWindow initial="/overview" shell={() => <Whole ui={ui} />} />
      </Case>
      <Case title="A logo and its places" layout="wide">
        <AppWindow initial="/reports" shell={() => <Bare ui={ui} />} />
      </Case>
    </>
  )
}

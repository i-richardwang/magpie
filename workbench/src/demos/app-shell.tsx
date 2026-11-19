import { Link } from '@tanstack/react-router'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon } from '../demo'
import { Frame, PAGES, SettingsGlyph, useFramePath, Wordmark } from '../frame'

export const title = 'App shell'
export const group = 'Layout'

const HelpGlyph = () => (
  <Icon d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01" />
)
const PlusGlyph = () => <Icon d="M12 5v14M5 12h14" />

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
          <ui.NavButton icon={<PlusGlyph />}>New draft</ui.NavButton>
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
    <ui.AppShell
      className="h-110"
      sidebar={
        <ui.Sidebar logo={<Wordmark />}>
          {PAGES.slice(0, 3).map((page) => (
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

export default function AppShellDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Every part"
        note="Its own router, kept in memory: a place pressed is the page one is on. The sidebar's button folds it, and what it was left at holds for the next visit; on a narrow window, the bar's button opens the same places in a panel."
        layout="wide"
      >
        <div className="relative overflow-hidden rounded-md">
          <Frame initial="/overview" shell={() => <Whole ui={ui} />} />
        </div>
      </Case>
      <Case title="A logo and its places" layout="wide">
        <div className="relative overflow-hidden rounded-md">
          <Frame initial="/reports" shell={() => <Bare ui={ui} />} />
        </div>
      </Case>
    </>
  )
}

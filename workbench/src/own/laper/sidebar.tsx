import { Link } from '@tanstack/react-router'

import { Menu, MenuHeader, MenuItem, MenuLink, MenuSeparator } from '../../../../registry/ui/laper/menu'
import { Page } from '../../../../registry/ui/laper/page'
import { AccountCard, NavButton, NavLink, Sidebar } from '../../../../registry/ui/laper/sidebar'
import { Case, Icon } from '../../demo'
import { Frame, GiftGlyph, PAGES, SettingsGlyph, useFramePath, Wordmark } from './parts/frame'

export const title = 'Sidebar'

const ACCOUNT = { name: 'Jordan Lee', avatar: 'J', detail: 'Editor · 120' }

/** The account card at the foot, its menu opening above it as Laper's user menu does. */
function Account() {
  return (
    <Menu
      side="top"
      kind="account"
      trigger={<AccountCard aria-label="Account" name={ACCOUNT.name} avatar={ACCOUNT.avatar} detail={ACCOUNT.detail} />}
    >
      <MenuHeader name={ACCOUNT.name} avatar={ACCOUNT.avatar} />
      <MenuLink render={<Link to="/settings" />} icon={<SettingsGlyph />}>
        Settings
      </MenuLink>
      <MenuSeparator />
      <MenuItem>Sign out</MenuItem>
    </Menu>
  )
}

/** The panel beside the sidebar, holding the page the frame is at. */
function Panel() {
  const path = useFramePath()
  const page = PAGES.find((each) => each.to === path)
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col py-2 pr-2">
      <Page title={page?.label ?? 'Settings'}>
        <p className="page-body text-caption text-ink-2">What the page holds.</p>
      </Page>
    </div>
  )
}

function WithAccount() {
  return (
    <div className="relative flex h-225 overflow-hidden rounded-md bg-canvas">
      <Sidebar logo={<Wordmark />} foot={<Account />}>
        {PAGES.map((page) => (
          <NavLink key={page.to} to={page.to} icon={page.icon}>
            {page.label}
          </NavLink>
        ))}
      </Sidebar>
      <Panel />
    </div>
  )
}

function WithActions() {
  return (
    <div className="relative flex h-225 overflow-hidden rounded-md bg-canvas">
      <Sidebar
        logo={<Wordmark />}
        actions={
          <>
            <NavLink to="/settings" icon={<SettingsGlyph />}>
              Settings
            </NavLink>
            <NavButton icon={<GiftGlyph />}>Invite</NavButton>
          </>
        }
      >
        {PAGES.slice(0, 3).map((page) => (
          <NavLink key={page.to} to={page.to} icon={page.icon}>
            {page.label}
          </NavLink>
        ))}
        <NavButton icon={<Icon d="M12 5v14M5 12h14" />}>New</NavButton>
      </Sidebar>
      <Panel />
    </div>
  )
}

export default function SidebarDemo() {
  return (
    <>
      <Case
        title="Open, with the account at its foot"
        note="The current page lit, another lit a little under the pointer, its icon giving way to a chevron. The account card's menu opens above it. The button beside the logo folds every sidebar on this page, as it does in an app."
        layout="wide"
      >
        <Frame initial="/overview" shell={WithAccount} />
      </Case>
      <Case title="Folded to its icons" layout="wide">
        <div data-sidebar="collapsed">
          <Frame initial="/overview" shell={WithAccount} />
        </div>
      </Case>
      <Case
        title="With rows at its foot"
        note="Rows kept apart from the pages: a page (Settings, current once pressed) and an action."
        layout="wide"
      >
        <Frame initial="/overview" shell={WithActions} />
      </Case>
      <Case title="With rows at its foot, folded" layout="wide">
        <div data-sidebar="collapsed">
          <Frame initial="/settings" shell={WithActions} />
        </div>
      </Case>
    </>
  )
}

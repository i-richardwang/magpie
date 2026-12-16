import { Settings, SunMoon } from 'lucide-react'

import { Button } from '../../../../registry/ui/laper2/button'
import { Menu, MenuHeader, MenuItem, MenuLink, MenuSeparator } from '../../../../registry/ui/laper2/menu'
import { Case, Icon } from '../../demo'

export const title = 'Account menu'

const Leave = () => <Icon d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />

export default function AccountMenuDemo() {
  return (
    <>
      <Case
        title="Headed by who it belongs to"
        note="A Menu of the account kind (laper2's own), as Laper's account menu: 292px wide, its MenuHeader a 52px row holding the 32px avatar, the name in semibold over the plan, and a chevron, which opens the account's page; then rows as an action menu's, each 15px icon 8px from its label."
      >
        <Menu kind="account" trigger={<Button>Ada Lin</Button>}>
          <MenuHeader name="Ada Lin" avatar={null} plan="Pro plan" href="#/account-menu" />
          <MenuSeparator />
          <MenuLink href="#/account-menu" icon={<Settings />}>
            Preferences
          </MenuLink>
          <MenuItem icon={<SunMoon />}>Appearance</MenuItem>
          <MenuSeparator />
          <MenuItem icon={<Leave />}>Sign out</MenuItem>
        </Menu>
      </Case>
      <Case
        title="A long name, saying only who it is"
        note="Whole, over as many lines as it takes, the menu no wider for it. With nowhere to lead, the head is no row and has no chevron."
      >
        <Menu kind="account" trigger={<Button>Noor Haddad-Okonkwo</Button>}>
          <MenuHeader name="Noor Haddad-Okonkwo of the North Office Design Studio" avatar={null} plan="Free plan" />
          <MenuSeparator />
          <MenuItem icon={<Leave />}>Sign out</MenuItem>
        </Menu>
      </Case>
    </>
  )
}

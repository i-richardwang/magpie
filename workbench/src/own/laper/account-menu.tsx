import { Button } from '../../../../registry/ui/laper/button'
import { Menu, MenuHeader, MenuItem, MenuLink, MenuSeparator } from '../../../../registry/ui/laper/menu'
import { Case, Icon } from '../../demo'

export const title = 'Account menu'

const Person = () => <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" />
const Leave = () => <Icon d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />

export default function AccountMenuDemo() {
  return (
    <>
      <Case
        title="Headed by who it belongs to"
        note="A Menu of the account kind (laper's own): 256px wide, its MenuHeader the avatar at 40px and the name in semibold, which is not an action; then the actions, their icons at the row's end."
      >
        <Menu kind="account" trigger={<Button>Ada Lin</Button>}>
          <MenuHeader name="Ada Lin" avatar={null} />
          <MenuLink href="#/account-menu" icon={<Person />}>
            Profile
          </MenuLink>
          <MenuSeparator />
          <MenuItem icon={<Leave />}>Sign out</MenuItem>
        </Menu>
      </Case>
      <Case title="A long name" note="Whole, over as many lines as it takes, the menu no wider for it.">
        <Menu kind="account" trigger={<Button>Noor Haddad-Okonkwo</Button>}>
          <MenuHeader name="Noor Haddad-Okonkwo of the North Office Design Studio" avatar={null} />
          <MenuItem icon={<Leave />}>Sign out</MenuItem>
        </Menu>
      </Case>
    </>
  )
}

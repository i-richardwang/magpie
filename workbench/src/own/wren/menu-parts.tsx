import { FileText, LayoutGrid, List, Settings } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../../../../registry/ui/wren/button'
import {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  Submenu,
} from '../../../../registry/ui/wren/menu'
import { Case } from '../../demo'

export const title = 'Menu parts'

export default function MenuPartsDemo() {
  const [settings, setSettings] = useState({ autoSave: true, notifications: false })
  const [sort, setSort] = useState('name')
  const [chosen, setChosen] = useState('nothing yet')
  return (
    <>
      <Case
        title="Groups"
        note="Rows that belong together under a small heading in capitals, which names the group to a screen reader. A row without an icon keeps the icon's room where another has one."
      >
        <Menu trigger={<Button>Group Items</Button>}>
          <MenuGroup label="View">
            <MenuItem icon={<LayoutGrid />}>Grid</MenuItem>
            <MenuItem icon={<List />}>List</MenuItem>
          </MenuGroup>
          <MenuGroup label="Sort by">
            <MenuItem>Name</MenuItem>
            <MenuItem>Date</MenuItem>
          </MenuGroup>
        </Menu>
      </Case>
      <Case
        title="Checkable rows"
        note="Each turned on and off in turn, ticked in the icon's room while it is on; the menu stays open."
      >
        <Menu trigger={<Button>Checkbox Items</Button>}>
          <MenuCheckboxItem
            checked={settings.autoSave}
            onCheckedChange={(checked) => setSettings((now) => ({ ...now, autoSave: checked }))}
          >
            Auto Save
          </MenuCheckboxItem>
          <MenuCheckboxItem
            checked={settings.notifications}
            onCheckedChange={(checked) => setSettings((now) => ({ ...now, notifications: checked }))}
          >
            Email Notifications
          </MenuCheckboxItem>
          <MenuSeparator />
          <MenuItem>Settings…</MenuItem>
        </Menu>
      </Case>
      <Case
        title="One of a few"
        note="A radio group under its heading: the choice ticked in the icon's room; choosing another moves the tick and keeps the menu open."
      >
        <Menu trigger={<Button>Sort</Button>}>
          <MenuRadioGroup label="Sort by" value={sort} onValueChange={setSort}>
            <MenuRadioItem value="name">Name</MenuRadioItem>
            <MenuRadioItem value="date">Date</MenuRadioItem>
            <MenuRadioItem value="size">Size</MenuRadioItem>
          </MenuRadioGroup>
        </Menu>
      </Case>
      <Case
        title="A submenu"
        note="Opened by resting the pointer on its row, a press, or the arrow key toward it; its row stays lit while it is open. The last row chosen is said beside the button."
      >
        <Menu trigger={<Button>Open Menu</Button>}>
          <MenuItem icon={<Settings />} onClick={() => setChosen('Preferences')}>
            Preferences
          </MenuItem>
          <MenuSeparator />
          <Submenu label="Recent Files">
            <MenuItem onClick={() => setChosen('Report_Q4.pdf')}>Report_Q4.pdf</MenuItem>
            <MenuItem onClick={() => setChosen('Notes.md')}>Notes.md</MenuItem>
          </Submenu>
          <MenuGroup label="Export">
            <MenuItem icon={<FileText />} onClick={() => setChosen('Export as PDF')}>
              Export as PDF
            </MenuItem>
            <MenuItem onClick={() => setChosen('Export as Markdown')}>Export as Markdown</MenuItem>
          </MenuGroup>
        </Menu>
        <span className="text-caption text-ink-2">Chosen: {chosen}</span>
      </Case>
      <Case title="A disabled submenu" note="Reached by the arrow keys and read, it opens nothing.">
        <Menu trigger={<Button>Move</Button>}>
          <MenuItem>Rename</MenuItem>
          <Submenu label="Move to" disabled>
            <MenuItem>Archive</MenuItem>
          </Submenu>
        </Menu>
      </Case>
    </>
  )
}

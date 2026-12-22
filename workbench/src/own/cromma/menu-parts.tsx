import {
  Archive,
  ArrowDownWideNarrow,
  Bot,
  CalendarDays,
  FilePlus,
  FileText,
  Folder,
  FolderPlus,
  Rows3,
  Tag,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'

import { Button } from '../../../../registry/ui/cromma/button'
import {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  Submenu,
} from '../../../../registry/ui/cromma/menu'
import { Case } from '../../demo'

export const title = 'Menu parts'

const ORDERS: Record<string, string> = { created: 'Created', name: 'Name' }

export default function MenuPartsDemo() {
  const [shown, setShown] = useState({ archived: false, compact: true })
  const [group, setGroup] = useState('folder')
  const [order, setOrder] = useState('created')
  const [chosen, setChosen] = useState('nothing yet')
  return (
    <>
      <Case
        title="Everything a menu holds"
        note="The menu of a list as CrommaCode's sidebar has it: actions under a heading, one choice of a few, then what the list shows, a submenu saying what it is set to and two settings turned on and off. Choosing or turning one keeps the menu open."
      >
        <Menu trigger={<Button>View</Button>}>
          <MenuGroup label="Actions">
            <MenuItem icon={<FilePlus />}>New document</MenuItem>
            <MenuItem icon={<FolderPlus />}>New folder</MenuItem>
          </MenuGroup>
          <MenuRadioGroup label="Group by" value={group} onValueChange={setGroup}>
            <MenuRadioItem value="folder" icon={<Folder />}>
              By folder
            </MenuRadioItem>
            <MenuRadioItem value="tag" icon={<Tag />}>
              By tag
            </MenuRadioItem>
            <MenuRadioItem value="agent" icon={<Bot />}>
              By agent
            </MenuRadioItem>
          </MenuRadioGroup>
          <MenuGroup label="View properties">
            <Submenu label="Sort" icon={<ArrowDownWideNarrow />} detail={ORDERS[order]}>
              <MenuRadioGroup value={order} onValueChange={setOrder}>
                <MenuRadioItem value="created" icon={<CalendarDays />}>
                  Created
                </MenuRadioItem>
                <MenuRadioItem value="name" icon={<FileText />}>
                  Name
                </MenuRadioItem>
              </MenuRadioGroup>
            </Submenu>
            <MenuCheckboxItem
              icon={<Archive />}
              checked={shown.archived}
              onCheckedChange={(archived) => setShown((now) => ({ ...now, archived }))}
            >
              Archived
            </MenuCheckboxItem>
            <MenuCheckboxItem
              icon={<Rows3 />}
              checked={shown.compact}
              onCheckedChange={(compact) => setShown((now) => ({ ...now, compact }))}
            >
              Compact view
            </MenuCheckboxItem>
          </MenuGroup>
        </Menu>
      </Case>
      <Case
        title="A submenu"
        note="Opened by resting the pointer on its row, a press, or the arrow key toward it. Its row stays lit while it is open. The last row chosen is said beside the button."
      >
        <Menu trigger={<Button>Move</Button>}>
          <Submenu label="Folder" icon={<Folder />} detail="Quarterly planning and review">
            <MenuItem onClick={() => setChosen('Drafts')}>Drafts</MenuItem>
            <MenuItem onClick={() => setChosen('Quarterly planning')}>Quarterly planning</MenuItem>
          </Submenu>
          <MenuItem icon={<Archive />} onClick={() => setChosen('Archive')}>
            Archive
          </MenuItem>
          <MenuSeparator />
          <MenuItem icon={<Trash2 />} variant="danger" onClick={() => setChosen('Delete')}>
            Delete
          </MenuItem>
        </Menu>
        <span className="text-caption text-ink-2">Chosen: {chosen}</span>
      </Case>
      <Case
        title="Rows that cannot be used"
        note="Reached by the arrow keys and read; the submenu opens nothing, the setting does not turn."
      >
        <Menu trigger={<Button>Options</Button>}>
          <MenuItem>Rename</MenuItem>
          <Submenu label="Move to" disabled>
            <MenuItem>Archive</MenuItem>
          </Submenu>
          <MenuCheckboxItem defaultChecked disabled>
            Shared with the team
          </MenuCheckboxItem>
        </Menu>
      </Case>
    </>
  )
}

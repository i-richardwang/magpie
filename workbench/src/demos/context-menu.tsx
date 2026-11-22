import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Copy, Icon, Pencil, Trash } from '../demo'

export const title = 'ContextMenu'
export const group = 'Overlays'

const Folder = () => <Icon d="M3 7h6l2 2h10v10H3z" />

/** An area to right-click, standing for what a page lists: a panel of its own. */
function Area({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid w-80 place-items-center gap-1 rounded-lg border border-dashed border-line px-6 py-10 text-center">
      {children}
    </div>
  )
}

export default function ContextMenuDemo({ ui }: { ui: Style }) {
  const [chosen, setChosen] = useState('nothing yet')
  const [open, setOpen] = useState(false)
  return (
    <>
      <Case
        title="On a card"
        note="A right click opens it where the pointer is; the arrow keys move through the rows, Enter chooses, Escape closes it."
      >
        <ui.ContextMenu
          menu={
            <>
              <ui.MenuLink href="#/context-menu">Open</ui.MenuLink>
              <ui.MenuItem onClick={() => setChosen('Rename')}>Rename</ui.MenuItem>
              <ui.MenuSeparator />
              <ui.MenuItem variant="danger" onClick={() => setChosen('Delete')}>
                Delete
              </ui.MenuItem>
            </>
          }
        >
          <ui.CardGrid aria-label="Drafts">
            <ui.Card title="Spring catalogue" description="Edited 5 hours ago">
              <p className="text-caption text-ink-2">Two chapters, eleven pages.</p>
            </ui.Card>
          </ui.CardGrid>
        </ui.ContextMenu>
        <p className="text-caption text-ink-2">Chosen: {chosen}</p>
      </Case>
      <Case title="Rows with icons">
        <ui.ContextMenu
          menu={
            <>
              <ui.MenuItem icon={<Folder />}>Open</ui.MenuItem>
              <ui.MenuItem icon={<Copy />}>Copy</ui.MenuItem>
              <ui.MenuSeparator />
              <ui.MenuItem icon={<Pencil />}>Rename</ui.MenuItem>
              <ui.MenuItem icon={<Pencil />} disabled>
                Move
              </ui.MenuItem>
              <ui.MenuSeparator />
              <ui.MenuItem icon={<Trash />} variant="danger">
                Delete
              </ui.MenuItem>
            </>
          }
        >
          <Area>
            <p className="text-body font-medium text-ink">Right-click this panel</p>
            <p className="text-caption text-ink-2">Or press and hold it on a touch screen.</p>
          </Area>
        </ui.ContextMenu>
      </Case>
      <Case title="Held by the app" note="The page keeps whether it is open, and hears each opening and closing.">
        <ui.ContextMenu
          open={open}
          onOpenChange={setOpen}
          menu={
            <>
              <ui.MenuItem>Rename</ui.MenuItem>
              <ui.MenuItem>Duplicate</ui.MenuItem>
            </>
          }
        >
          <Area>
            <p className="text-body font-medium text-ink">Right-click this panel</p>
          </Area>
        </ui.ContextMenu>
        <p className="text-caption text-ink-2">{open ? 'Open' : 'Closed'}</p>
      </Case>
      <Case title="Disabled" note="A right click shows the browser's own menu.">
        <ui.ContextMenu disabled menu={<ui.MenuItem>Rename</ui.MenuItem>}>
          <Area>
            <p className="text-body font-medium text-ink">Right-click this panel</p>
          </Area>
        </ui.ContextMenu>
      </Case>
    </>
  )
}

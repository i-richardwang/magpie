import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Copy, Icon, More, Pencil, Trash } from '../demo'

export const title = 'ContextMenu'
export const group = 'Overlays'

const Folder = () => <Icon d="M3 7h6l2 2h10v10H3z" />

const DRAFTS = ['Spring catalogue', 'Autumn price list', 'Winter stock count']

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
  const [drafts, setDrafts] = useState(DRAFTS)
  /** A draft's actions, the same behind its More button as in its context menu. */
  const actions = (draft: string) => (
    <>
      <ui.MenuLink href="#/context-menu">Open</ui.MenuLink>
      <ui.MenuItem onClick={() => setChosen(`Rename ${draft}`)}>Rename</ui.MenuItem>
      <ui.MenuSeparator />
      <ui.MenuItem variant="danger" onClick={() => setDrafts((all) => all.filter((each) => each !== draft))}>
        Delete
      </ui.MenuItem>
    </>
  )
  return (
    <>
      <Case
        title="A shortcut to a row's actions"
        note="Every action is behind the row's More button, which the keyboard and a touch screen reach; the context menu is only a shortcut to them. A right click opens it where the pointer is; Shift+F10 or the ContextMenu key opens it under what has the focus in the row, its first action lit. Delete removes the row, and the focus goes on to the next."
        layout="stack"
      >
        <ui.Section title="Drafts">
          <ui.RowList empty="No drafts left.">
            {drafts.map((draft) => (
              <ui.Row key={draft}>
                <ui.ContextMenu menu={actions(draft)}>
                  <div className="flex items-center justify-between gap-3">
                    <ui.TextLink href="#/context-menu">{draft}</ui.TextLink>
                    <ui.Menu
                      align="end"
                      trigger={<ui.IconButton size="sm" label={`More actions on ${draft}`} icon={<More />} />}
                    >
                      {actions(draft)}
                    </ui.Menu>
                  </div>
                </ui.ContextMenu>
              </ui.Row>
            ))}
          </ui.RowList>
        </ui.Section>
        <div className="flex items-center gap-4">
          <p className="text-caption text-ink-2">Chosen: {chosen}</p>
          {drafts.length < DRAFTS.length && (
            <ui.Button size="sm" onClick={() => setDrafts(DRAFTS)}>
              Put the drafts back
            </ui.Button>
          )}
        </div>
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

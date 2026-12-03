import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { Side } from '../../../registry/ui/contract/placement'
import { Case, Icon, Send, Trash, wait } from '../demo'

export const title = 'IconButton'
export const group = 'Actions'

const Refresh = () => <Icon d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" />
const More = () => (
  <Icon>
    <circle cx="5" cy="12" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
  </Icon>
)
const Columns = () => <Icon d="M4 4h16v16H4zM12 4v16" />
const Open = () => <Icon d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />

const SIDES: ReadonlyArray<Side> = ['top', 'right', 'bottom', 'left']

function Reload({ ui }: { ui: Style }) {
  const [loading, setLoading] = useState(false)
  return (
    <ui.IconButton
      label="Refresh the figures"
      icon={<Refresh />}
      loading={loading}
      onClick={async () => {
        setLoading(true)
        await wait(2000)
        setLoading(false)
      }}
    />
  )
}

function Compare({ ui }: { ui: Style }) {
  const [on, setOn] = useState(false)
  return (
    <ui.IconButton label="Compare side by side" icon={<Columns />} pressed={on} onClick={() => setOn((was) => !was)} />
  )
}

export default function IconButtonDemo({ ui }: { ui: Style }) {
  const [loading, setLoading] = useState(false)
  return (
    <>
      <Case
        title="Sizes"
        note="In a row (sm), in a header (md, unless given), on its own over what it acts on (lg). Its label is its name and its tooltip."
      >
        <ui.IconButton label="Send now" icon={<Send />} size="sm" />
        <ui.IconButton label="Send now" icon={<Send />} />
        <ui.IconButton label="Send now" icon={<Send />} size="lg" />
      </Case>
      <Case title="Disabled" note="It keeps the focus and the pointer, so its tooltip shows; a press does nothing.">
        <ui.IconButton label="Delete" icon={<Trash />} size="sm" disabled />
        <ui.IconButton label="Delete" icon={<Trash />} disabled />
        <ui.IconButton label="Delete" icon={<Trash />} size="lg" disabled />
      </Case>
      <Case
        title="Loading"
        note="Pressed, the first is at work for two seconds; ticked, Loading puts the others to work in each size. The sign of work takes the icon's place, the box kept, and it is said in its name."
        layout="stack"
      >
        <ui.Checkbox checked={loading} onCheckedChange={setLoading}>
          Loading
        </ui.Checkbox>
        <div className="flex flex-wrap items-center gap-4">
          <Reload ui={ui} />
          <ui.IconButton label="Refresh the figures" icon={<Refresh />} size="sm" loading={loading} />
          <ui.IconButton label="Refresh the figures" icon={<Refresh />} loading={loading} />
          <ui.IconButton label="Refresh the figures" icon={<Refresh />} size="lg" loading={loading} />
        </div>
      </Case>
      <Case title="A toggle" note="Pressed while it is on; a screen reader hears whether it is.">
        <Compare ui={ui} />
        <ui.IconButton label="Compare side by side" icon={<Columns />} pressed={false} />
        <ui.IconButton label="Compare side by side" icon={<Columns />} pressed />
      </Case>
      <Case
        title="Opening a menu"
        note="A menu’s trigger: it says that it opens one, and the menu returns the focus to it."
      >
        <ui.Menu trigger={<ui.IconButton label="More actions" icon={<More />} />}>
          <ui.MenuItem>Export</ui.MenuItem>
          <ui.MenuItem>Duplicate</ui.MenuItem>
          <ui.MenuSeparator />
          <ui.MenuItem variant="danger">Delete</ui.MenuItem>
        </ui.Menu>
        <ui.Menu trigger={<ui.IconButton label="More actions" icon={<More />} size="sm" />}>
          <ui.MenuItem>Export</ui.MenuItem>
        </ui.Menu>
      </Case>
      <Case title="Tooltip sides" note="Each opens on its side, and turns to the other where the window ends too soon.">
        {SIDES.map((side) => (
          <ui.IconButton key={side} label={`On the ${side}`} icon={<Send />} side={side} />
        ))}
      </Case>
      <Case
        title="With a shortcut"
        note="The keys that do the same, said to a screen reader and, where the style shows them, in the tooltip."
      >
        <ui.IconButton label="Send now" icon={<Send />} keys={['mod', 'Enter']} />
        <ui.IconButtonLink label="Open the Button page" icon={<Open />} href="#/button" keys={['alt', 'O']} />
      </Case>
      <Case title="A link" note="An IconButtonLink goes elsewhere: an <a>, or the router's link through render.">
        <ui.IconButtonLink label="Open the Button page" icon={<Open />} href="#/button" size="sm" />
        <ui.IconButtonLink label="Open the Button page" icon={<Open />} href="#/button" />
        <ui.IconButtonLink label="Open the Button page" icon={<Open />} href="#/button" size="lg" />
      </Case>
      <Case title="In a line of text" note="A small one at the end of a row.">
        <span className="flex items-center gap-1 text-body text-ink">
          Weekly sales
          <ui.IconButton label="Refresh the figures" icon={<Refresh />} size="sm" />
        </span>
      </Case>
    </>
  )
}

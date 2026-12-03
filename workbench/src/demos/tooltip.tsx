import type { Style } from '../../../registry/ui/contract/components'
import type { Side } from '../../../registry/ui/contract/placement'
import { Case, More, Send } from '../demo'

export const title = 'Tooltip'
export const group = 'Overlays'

const SIDES: ReadonlyArray<Side> = ['top', 'right', 'bottom', 'left']

export default function TooltipDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="On buttons"
        note="It shows after the pointer rests, or on focus by Tab; Escape or leaving hides it. Passing from one to the next may skip the wait."
      >
        <ui.Tooltip content="Sends it to the Sales team now">
          <ui.Button>Send now</ui.Button>
        </ui.Tooltip>
        <ui.Tooltip content="Keeps what was typed">
          <ui.Button variant="primary">Save</ui.Button>
        </ui.Tooltip>
        <ui.Tooltip content="Goes to the Button page">
          <ui.ButtonLink href="#/button">Button page</ui.ButtonLink>
        </ui.Tooltip>
      </Case>
      <Case
        title="On an icon alone"
        note="The button's aria-label says what the tooltip says, so a screen reader hears it too."
      >
        <ui.Tooltip content="Send now">
          <ui.Button aria-label="Send now" icon={<Send />} />
        </ui.Tooltip>
        <ui.Tooltip content="Send now">
          <ui.Button variant="ghost" aria-label="Send now" icon={<Send />} />
        </ui.Tooltip>
      </Case>
      <Case
        title="Back from a menu"
        note="Escape or a choice gives the focus back to the button, ringed, with no tooltip: the reader has just used it. Tab away and back, or rest the pointer on it, and it shows."
      >
        <ui.Menu trigger={<ui.IconButton label="More actions" icon={<More />} />}>
          <ui.MenuItem>Export</ui.MenuItem>
          <ui.MenuItem>Duplicate</ui.MenuItem>
        </ui.Menu>
      </Case>
      <Case title="Sides" note="Each opens on its side, and turns to the other where the window ends too soon.">
        {SIDES.map((side) => (
          <ui.Tooltip key={side} side={side} content={`On the ${side}`}>
            <ui.Button>{side}</ui.Button>
          </ui.Tooltip>
        ))}
      </Case>
      <Case
        title="On a disabled button"
        note="A disabled button keeps its focus and the pointer, so its tooltip shows."
      >
        <ui.Tooltip content="Only Kim Osei can send this report">
          <ui.Button disabled>Send now</ui.Button>
        </ui.Tooltip>
      </Case>
      <Case
        title="With a shortcut"
        note="keys names the shortcut that does the same: the button says it to a screen reader, and a style may show it after the words."
      >
        <ui.Tooltip content="Search" keys={['mod', 'K']}>
          <ui.Button>Search</ui.Button>
        </ui.Tooltip>
        <ui.Tooltip content="Send now" keys={['mod', 'Enter']}>
          <ui.Button variant="primary">Send now</ui.Button>
        </ui.Tooltip>
      </Case>
      <Case title="Long text" note="It wraps within its own width.">
        <ui.Tooltip content="Sends this week's figures to the 12 people on the Sales team now, ahead of Monday's usual copy, which is still sent as planned.">
          <ui.Button>Send now</ui.Button>
        </ui.Tooltip>
      </Case>
    </>
  )
}

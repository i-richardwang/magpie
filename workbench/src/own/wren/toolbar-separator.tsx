import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Underline } from 'lucide-react'

import { Toolbar, ToolbarButton, ToolbarSeparator } from '../../../../registry/ui/wren/toolbar'
import { Case } from '../../demo'

export const title = 'ToolbarSeparator'

export default function ToolbarSeparatorDemo() {
  return (
    <Case
      title="Between groups of buttons"
      note="A short line in the divider's colour, read by a screen reader as a separator; the arrow keys pass over it from one group to the next."
    >
      <Toolbar aria-label="Text">
        <ToolbarButton label="Bold" icon={<Bold />} keys={['mod', 'B']} />
        <ToolbarButton label="Italic" icon={<Italic />} keys={['mod', 'I']} />
        <ToolbarButton label="Underline" icon={<Underline />} keys={['mod', 'U']} />
        <ToolbarSeparator />
        <ToolbarButton label="Align left" icon={<AlignLeft />} />
        <ToolbarButton label="Align centre" icon={<AlignCenter />} />
        <ToolbarButton label="Align right" icon={<AlignRight />} />
      </Toolbar>
    </Case>
  )
}

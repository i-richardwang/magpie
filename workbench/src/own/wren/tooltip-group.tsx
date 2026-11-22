import { Copy, Download, Pencil, Share2, Trash2 } from 'lucide-react'

import { IconButton } from '../../../../registry/ui/wren/icon-button'
import { TooltipGroup } from '../../../../registry/ui/wren/tooltip'
import { Case } from '../../demo'

export const title = 'TooltipGroup'

export default function TooltipGroupDemo() {
  return (
    <>
      <Case
        title="Controls that stand together"
        note="Once one tooltip is open, moving to a neighbour shows its words without the wait: the one card glides there, growing or shrinking to the new words as they crossfade."
      >
        <TooltipGroup>
          <div className="flex items-center gap-1">
            <IconButton label="Edit" icon={<Pencil />} />
            <IconButton label="Make a copy" icon={<Copy />} />
            <IconButton label="Share with the team" icon={<Share2 />} />
            <IconButton label="Download" icon={<Download />} keys={['mod', 'S']} />
            <IconButton label="Delete" icon={<Trash2 />} />
          </div>
        </TooltipGroup>
      </Case>
      <Case
        title="Far apart"
        note="Across more than 280px the card does not cross the page: it pops up afresh at the other control."
        layout="stack"
      >
        <TooltipGroup>
          <div className="flex items-center justify-between">
            <IconButton label="Edit" icon={<Pencil />} />
            <IconButton label="Delete" icon={<Trash2 />} />
          </div>
        </TooltipGroup>
      </Case>
    </>
  )
}

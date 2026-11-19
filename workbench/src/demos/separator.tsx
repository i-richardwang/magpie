import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Separator'
export const group = 'Layout'

export default function SeparatorDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Across"
        note="Between stacked parts, each with room of its own; what room the line keeps is the style's."
        layout="stack"
      >
        <div className="text-body text-ink">
          <p className="py-2.5">Model provider</p>
          <ui.Separator />
          <p className="py-2.5">Default model</p>
          <ui.Separator dashed />
          <p className="py-2.5">Context window</p>
        </div>
      </Case>
      <Case title="Upright" note="Between things set side by side in a row.">
        <div className="flex items-center gap-3 text-body text-ink">
          <span>Copy</span>
          <ui.Separator orientation="vertical" />
          <span>Edit</span>
          <ui.Separator orientation="vertical" dashed />
          <span>Delete</span>
        </div>
      </Case>
      <Case title="With words" note="The words are read; the lines either side are drawn only." layout="stack">
        <ui.Separator>or</ui.Separator>
        <ui.Separator dashed>Older</ui.Separator>
      </Case>
    </>
  )
}

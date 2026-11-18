import { Kbd } from '../../../../registry/ui/wren/kbd'
import { Case } from '../../demo'

export const title = 'Kbd looks'

export default function KbdLooksDemo() {
  return (
    <>
      <Case title="Compact" note="Every key in one cap, as in a search field's corner or after a tooltip's words.">
        <Kbd keys={['mod', 'K']} compact />
        <Kbd keys={['mod', 'Shift', 'P']} compact />
      </Case>
      <Case title="Borderless" note="The keys with no cap round them, for a hint in a sentence or a menu's row.">
        <Kbd keys={['mod', 'K']} variant="borderless" />
        <Kbd keys={['mod', 'Shift', 'P']} variant="borderless" />
      </Case>
    </>
  )
}

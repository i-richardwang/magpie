import { Kbd } from '../../../../registry/ui/laper2/kbd'
import { Case } from '../../demo'

export const title = 'Kbd looks'

export default function KbdLooksDemo() {
  return (
    <>
      <Case
        title="Compact"
        note="Every key in one cap, as Laper's tooltips show a shortcut: run together after their signs on an Apple keyboard, joined by + elsewhere."
      >
        <Kbd keys={['mod', '0']} compact />
        <Kbd keys={['mod', 'Shift', 'P']} compact />
        <Kbd keys={['Escape']} compact />
      </Case>
      <Case title="Plain" note="As Laper's menu rows show a shortcut: the code face, small, in the secondary ink.">
        <Kbd keys={['mod', 'D']} plain />
        <Kbd keys={['mod', 'Shift', 'P']} plain />
      </Case>
    </>
  )
}

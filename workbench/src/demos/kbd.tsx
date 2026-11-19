import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Kbd'
export const group = 'Data'

const NAMED: ReadonlyArray<readonly string[]> = [
  ['mod'],
  ['Meta'],
  ['Control'],
  ['Alt'],
  ['Enter'],
  ['Shift'],
  ['Tab'],
  ['Backspace'],
  [' '],
  ['Escape'],
  ['ArrowUp'],
  ['ArrowDown'],
  ['ArrowLeft'],
  ['ArrowRight'],
]

export default function KbdDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="One key" note="A letter, a figure, a sign: what is printed on the key.">
        <ui.Kbd keys={['K']} />
        <ui.Kbd keys={['/']} />
        <ui.Kbd keys={['?']} />
      </Case>
      <Case
        title="Held together"
        note="mod is the key a shortcut is held with: Cmd on an Apple keyboard, Ctrl elsewhere. A screen reader hears the keys' names joined by “+”."
      >
        <ui.Kbd keys={['mod', 'K']} />
        <ui.Kbd keys={['Shift', 'Enter']} />
        <ui.Kbd keys={['mod', 'Shift', 'P']} />
        <ui.Kbd keys={['Alt', 'Backspace']} />
        <ui.Kbd keys={['Control', 'Tab']} />
      </Case>
      <Case title="Keys with a name" note="Each as the style draws it: in words, or as the sign on the key.">
        {NAMED.map((keys) => (
          <ui.Kbd key={keys.join()} keys={keys} />
        ))}
      </Case>
      <Case title="In a sentence" note="Read in its place in the sentence.">
        <p className="flex flex-wrap items-center gap-1 text-body text-ink-2">
          Press <ui.Kbd keys={['mod', 'Enter']} /> to send, or <ui.Kbd keys={['Escape']} /> to put it away.
        </p>
      </Case>
      <Case
        title="Beside what it does"
        note="At the end of a row, as a list of shortcuts sets them out."
        layout="stack"
      >
        {[
          { what: 'Search everything', keys: ['mod', 'K'] },
          { what: 'New report', keys: ['mod', 'Shift', 'N'] },
          { what: 'Show the shortcuts', keys: ['?'] },
        ].map((row) => (
          <div key={row.what} className="flex items-center justify-between gap-4 text-body text-ink">
            {row.what}
            <ui.Kbd keys={row.keys} />
          </div>
        ))}
      </Case>
    </>
  )
}

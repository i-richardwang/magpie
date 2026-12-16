import { clsx } from 'clsx'

import type { KbdProps as ContractProps } from '../contract/kbd'
import { keyName, keyOf, useKeys } from '../contract/kbd'

// Keys to press, as Laper's (its Kbd), drawn by styles/laper2/components/kbd.css: each key its
// etched keycap, named in words or an arrow, joined by a faint +; or, as Laper writes a
// shortcut in a tooltip and a menu's row, the keys as one word, in one cap or in plain type.

/** A key's name on its own cap, as Laper writes it: as the contract names it, but Alt on every keyboard. */
const capName = (key: string, apple: boolean) => (key === 'Alt' ? 'Alt' : keyName(key, apple))

/** The modifiers an Apple keyboard prints as a sign, as Laper writes ⌘ before a shortcut's key. */
const APPLE_SIGNS: Record<string, string> = { mod: '⌘', Meta: '⌘', Shift: '⇧', Alt: '⌥', Control: '⌃' }

/** The keys as one word: run together after their signs on an Apple keyboard ("⌘0"), joined by + elsewhere ("Ctrl+0"). */
const shortcut = (keys: readonly string[], apple: boolean) =>
  apple
    ? keys.map((key) => APPLE_SIGNS[keyOf(key)] ?? keyName(key, true)).join('')
    : keys.map((key) => keyName(key, false)).join('+')

export type KbdProps = ContractProps & {
  /** The keys as one word in one cap, as Laper's tooltips show a shortcut. */
  compact?: boolean | undefined
  /** The keys as one word in plain type, as Laper's menu rows show a shortcut. */
  plain?: boolean | undefined
}

/**
 * A screen reader hears the keys' names joined by "+", whatever is drawn. `mod` is Cmd on an
 * Apple keyboard and Ctrl elsewhere. Its caps are Laper's one size, 24px tall, standing in a
 * line of text on its middle.
 */
export function Kbd(props: KbdProps) {
  const { keys, compact = false, plain = false } = props
  const read = useKeys(keys)
  const word = shortcut(read.keys, read.apple)
  return (
    <kbd className={clsx('laper2-kbd', plain && 'laper2-kbd-plain')}>
      <span className="sr-only">{read.spoken}</span>
      <span aria-hidden="true" className="laper2-kbd-caps">
        {plain ? (
          word
        ) : compact ? (
          <span className="laper2-kbd-cap">{word}</span>
        ) : (
          read.keys.map((key, index) => (
            <span key={key} className="laper2-kbd-key">
              {index > 0 && <span className="laper2-kbd-plus">+</span>}
              <span className="laper2-kbd-cap">{capName(key, read.apple)}</span>
            </span>
          ))
        )}
      </span>
    </kbd>
  )
}

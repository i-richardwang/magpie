import { useEffect, useEffectEvent, useSyncExternalStore } from 'react'

// Keys to press, in every style: a hint set beside what they do (a search's Cmd K, a menu
// item's Enter) or in a sentence ("Press Enter to send"). A style draws each key as its source
// draws a keycap; what the keys are called, and how they are read out, is the contract's.

/**
 * The keys pressed together, read out as their names joined by "+" ("Ctrl+K"), so a hint in a
 * sentence is heard as it is seen. What they do is said by what they are beside.
 */
export interface KbdProps {
  /**
   * The keys, in the order they are held: `mod`, the key a shortcut is held with (Cmd on an
   * Apple keyboard, Ctrl elsewhere); a key's name as `KeyboardEvent.key` gives it (`Shift`,
   * `Alt`, `Enter`, `Escape`, `Backspace`, `Tab`, `ArrowUp`), in any case; or the character on
   * it (`K`, `/`), a letter written as a capital.
   */
  keys: readonly string[]
}

/** The keys with a name, by how a caller may write them, each to how it is known here. */
const NAMED: Record<string, string> = {
  mod: 'mod',
  meta: 'Meta',
  control: 'Control',
  alt: 'Alt',
  shift: 'Shift',
  enter: 'Enter',
  escape: 'Escape',
  backspace: 'Backspace',
  delete: 'Delete',
  tab: 'Tab',
  ' ': ' ',
  space: ' ',
  arrowup: 'ArrowUp',
  arrowdown: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  arrowright: 'ArrowRight',
}

/**
 * A key as a style looks it up: its name as `KeyboardEvent.key` gives it (`mod` for the key a
 * shortcut is held with, `' '` for the space bar), or, for any other, the character on it, a
 * letter as a capital.
 */
export function keyOf(key: string): string {
  return NAMED[key.toLowerCase()] ?? (key.length === 1 ? key.toUpperCase() : key)
}

/** The name printed on a key, as it is read out, on an Apple keyboard or another. */
export function keyName(key: string, apple: boolean): string {
  switch (keyOf(key)) {
    case 'mod':
      return apple ? 'Cmd' : 'Ctrl'
    case 'Meta':
      return apple ? 'Cmd' : 'Win'
    case 'Control':
      return 'Ctrl'
    case 'Alt':
      return apple ? 'Option' : 'Alt'
    case 'Escape':
      return 'Esc'
    case ' ':
      return 'Space'
    case 'ArrowUp':
      return '↑'
    case 'ArrowDown':
      return '↓'
    case 'ArrowLeft':
      return '←'
    case 'ArrowRight':
      return '→'
    default:
      return keyOf(key)
  }
}

/**
 * The keys as `aria-keyshortcuts` says them to assistive technology: their names joined by "+",
 * the space bar as `Space`, and a shortcut held with `mod` said twice, held with Meta and with
 * Control, as either keyboard holds it ("Meta+K Control+K").
 */
export function keyShortcuts(keys: readonly string[]): string {
  const named = keys.map(keyOf).map((key) => (key === ' ' ? 'Space' : key))
  if (!named.includes('mod')) return named.join('+')
  return ['Meta', 'Control'].map((held) => named.map((key) => (key === 'mod' ? held : key)).join('+')).join(' ')
}

/** The modifiers a key event can carry, by how a shortcut names them. */
const MODIFIERS = ['Control', 'Meta', 'Alt', 'Shift'] as const

/**
 * Whether a key pressed is the shortcut `keys`, on an Apple keyboard or another (`mod` held as
 * Meta or as Control): its last key, with the modifiers it names held and no other.
 */
export function pressedKeys(event: KeyboardEvent, keys: readonly string[], apple: boolean): boolean {
  const named = keys.map(keyOf).map((key) => (key === 'mod' ? (apple ? 'Meta' : 'Control') : key))
  const last = named.at(-1)
  if (!last || keyOf(event.key) !== last) return false
  return MODIFIERS.every((modifier) => event.getModifierState(modifier) === named.includes(modifier))
}

const unchanging = () => () => {}
const APPLE = /mac|iphone|ipad|ipod/i
const appleNow = () => APPLE.test(navigator.userAgent)

/**
 * Whether the viewer's keyboard is an Apple one, which holds a shortcut with Cmd. A server has
 * no keyboard to ask, so it draws the others' (Ctrl), and the browser draws its own once it has
 * started.
 */
export function useAppleKeyboard(): boolean {
  return useSyncExternalStore(unchanging, appleNow, () => false)
}

/**
 * Calls `onPress` on the shortcut `keys` pressed wherever the focus is, on an Apple keyboard or
 * another (`pressedKeys`), the browser's own use of the keys held back. Without keys it listens
 * for nothing.
 */
export function useShortcut(keys: readonly string[] | undefined, onPress: () => void) {
  const apple = useAppleKeyboard()
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (!keys || !pressedKeys(event, keys, apple)) return
    event.preventDefault()
    onPress()
  })
  const listening = keys !== undefined
  useEffect(() => {
    if (!listening) return
    const listener = (event: KeyboardEvent) => onKey(event)
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [listening])
}

/**
 * What a style's Kbd is made of: whether the keyboard is an Apple one, each key as it is looked
 * up (`keyOf`), and the words a screen reader reads in place of the drawing, the keys' names
 * joined by "+". A style puts the words in the `<kbd>` it draws, out of sight, and hides the
 * drawing from assistive technology.
 */
export function useKeys(keys: readonly string[]) {
  const apple = useAppleKeyboard()
  return {
    apple,
    keys: keys.map(keyOf),
    spoken: keys.map((key) => keyName(key, apple)).join('+'),
  }
}

declare module './components' {
  interface Contract {
    Kbd: KbdProps
  }
}

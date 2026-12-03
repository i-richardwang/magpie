import type { KbdProps } from '../contract/kbd'
import { keyName, useKeys } from '../contract/kbd'
import { inText, KEYCAP, LINE_SLOT } from './indicator'

/** A key's name as Laper writes it (MU): as the contract names it, but Alt and Meta alike on every keyboard. */
const written = (key: string, apple: boolean) => (key === 'Meta' ? 'Cmd' : key === 'Alt' ? 'Alt' : keyName(key, apple))

/**
 * Keys to press, as Laper's (Ml): a keycap each, its name in words or an arrow, joined by a +
 * in the secondary ink at half. `mod` is Cmd on an Apple keyboard, as Laper writes it, and Ctrl
 * elsewhere (D31). Its letters are not spaced out: Laper's ask for wider tracking, which
 * computes to none there. Its 24px keycaps stand in a LINE_SLOT: in a row, as tall as Laper's
 * make it; in a sentence, on the line's middle, standing out past it.
 */
export function Kbd({ keys }: KbdProps) {
  const read = useKeys(keys)
  return (
    <kbd ref={inText} className={`${LINE_SLOT} gap-1 font-sans`}>
      <span className="sr-only">{read.spoken}</span>
      {read.keys.map((key, index) => (
        <span key={key} aria-hidden="true" className="contents">
          {index > 0 && <span className="px-0.5 text-micro text-ink-2/50">+</span>}
          <span className={`${KEYCAP} text-micro`}>{written(key, read.apple)}</span>
        </span>
      ))}
    </kbd>
  )
}

import { clsx } from 'clsx'
import {
  ArrowBigUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowRightToLine,
  ArrowUp,
  ChevronUp,
  Command,
  CornerDownLeft,
  Delete,
  Grid2x2,
  Option,
  Space,
} from 'lucide-react'

import type { KbdProps as ContractProps } from '../contract/kbd'
import { keyName, useKeys } from '../contract/kbd'

// Keys to press, drawn by styles/wren/components/kbd.css: each in a small filled cap, the keys
// an Apple keyboard marks with a symbol drawn as that symbol there, and in words elsewhere.

/** The keys drawn as a symbol on an Apple keyboard, and those drawn as one on every keyboard. */
const ON_APPLE: Record<string, React.ReactNode> = {
  mod: <Command className="wren-kbd-narrow" />,
  Meta: <Command className="wren-kbd-narrow" />,
  Alt: <Option className="wren-kbd-narrow" />,
  Control: <ChevronUp />,
  Shift: <ArrowBigUp className="wren-kbd-wide" strokeWidth={1.75} />,
  Enter: <CornerDownLeft />,
  Backspace: <Delete />,
  Tab: <ArrowRightToLine />,
}

const EVERYWHERE: Record<string, React.ReactNode> = {
  Meta: <Grid2x2 />,
  ' ': <Space />,
  ArrowUp: <ArrowUp />,
  ArrowDown: <ArrowDown />,
  ArrowLeft: <ArrowLeft />,
  ArrowRight: <ArrowRight />,
}

const drawn = (key: string, apple: boolean) =>
  (apple ? ON_APPLE[key] : undefined) ?? EVERYWHERE[key] ?? keyName(key, apple)

export type KbdProps = ContractProps & {
  /** Every key in one cap, as after a tooltip's words or in a search field's corner. */
  compact?: boolean | undefined
  /**
   * `filled` caps, unless given; `borderless`, the keys with no cap round them, in one, for a
   * hint in a sentence or a menu's row.
   */
  variant?: 'filled' | 'borderless' | undefined
}

export function Kbd(props: KbdProps) {
  const { keys, compact = false, variant = 'filled' } = props
  const read = useKeys(keys)
  const cap = clsx('wren-kbd-cap', variant === 'borderless' && 'wren-kbd-borderless')
  const caps =
    compact || variant === 'borderless' ? (
      <span className={cap}>
        {read.keys.map((key) => (
          <span key={key} className="wren-kbd-key">
            {drawn(key, read.apple)}
          </span>
        ))}
      </span>
    ) : (
      read.keys.map((key) => (
        <span key={key} className={cap}>
          {drawn(key, read.apple)}
        </span>
      ))
    )
  return (
    <kbd className="wren-kbd">
      <span className="sr-only">{read.spoken}</span>
      <span aria-hidden="true" className="wren-kbd-caps">
        {caps}
      </span>
    </kbd>
  )
}

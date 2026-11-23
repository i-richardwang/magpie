import type { Side } from './placement'

/**
 * A short visual label for what is under the pointer or has the keyboard's focus, in every
 * style: Base UI's Tooltip, which a style dresses. It is for sighted readers only, shown on a
 * rest of the pointer or on focus and gone on Escape or when either leaves, and never reaches
 * a screen reader or a touch screen. So what it describes is named on its own (its text, or an
 * `aria-label` that says what the tooltip says), and nothing a reader must know is left to it.
 */
export interface TooltipProps {
  /** What it shows: a few words, which may wrap. */
  content: React.ReactNode
  /**
   * The one element it describes, which it opens from and which keeps its own role, name and
   * behaviour: a Button, a link, a native element. A component given here passes on the props
   * and the ref it is handed to the element it draws.
   */
  children: React.ReactElement
  /** `top` unless given. */
  side?: Side | undefined
  /**
   * The shortcut that does what the element does, its keys named as a Kbd's are. The element
   * says it to assistive technology (`aria-keyshortcuts`); whether the tooltip also shows it is
   * the style's. Listening for the keys is the app's.
   */
  keys?: readonly string[] | undefined
}

declare module './components' {
  interface Contract {
    Tooltip: TooltipProps
  }
}

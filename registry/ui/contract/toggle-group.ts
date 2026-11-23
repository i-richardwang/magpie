// A few toggles set side by side as one control, in every style: what is on in an editor's
// toolbar (bold, italic), the kinds of thing a list shows, the one view of a few where none may
// be shown. Every style draws it on Base UI's ToggleGroup, each toggle Base UI's Toggle, so to a
// keyboard and a screen reader it is a group named by `aria-label`, each toggle a button that
// says whether it is pressed (`aria-pressed`). It is one stop for Tab; the arrow keys move
// between its toggles, passing over a disabled one, and press none; Space or Enter, or a press,
// turns the one in focus on or off.
//
// How it differs from what is beside it:
// - A Segmented is a choice always made: one of its options is chosen, cannot be un-chosen, and
//   the arrow keys choose as they move (a radio group). A ToggleGroup is a set of things on or
//   off: each can be turned off, so none may be on, and the arrow keys only move.
// - An IconButton that is `pressed` is one toggle on its own, an icon named by its tooltip. A
//   ToggleGroup holds several that belong together, each showing its words, one stop for Tab.
//
// Without `multiple`, at most one toggle is on: pressing another turns the one that was on off,
// and pressing the one that is on leaves none. With it, each is on or off on its own. An owner
// that wants one always on and none never asks for a Segmented.

/** One of the toggles. */
export interface ToggleProps<Value extends string = string> {
  /** What it stands for in the group's value while it is on. */
  value: Value
  /** What it is called: shown on it, and its name to a screen reader. */
  label: string
  /** Drawn with the label, which the toggle sizes: a format's glyph, a state's dot. */
  icon?: React.ReactNode | undefined
  /** It is shown, keeps the state it has, and cannot be pressed. */
  disabled?: boolean | undefined
}

export interface ToggleGroupProps<Value extends string = string> {
  /** What the toggles set, said by a screen reader as the group's name. */
  'aria-label': string
  /** The values of the toggles that are on, in no order that means anything; empty while none is. */
  value: readonly Value[]
  /** A toggle was turned on or off: the values of those now on. */
  onValueChange: (value: Value[]) => void
  /** Any number may be on at once; at most one unless given. */
  multiple?: boolean | undefined
  /** None of them can be pressed. */
  disabled?: boolean | undefined
  /** Its Toggles. */
  children: React.ReactNode
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

declare module './components' {
  interface Contract {
    Toggle: ToggleProps
    ToggleGroup: ToggleGroupProps
  }
  interface GenericComponents {
    Toggle: <Value extends string>(props: ToggleProps<Value>) => React.ReactNode
    ToggleGroup: <Value extends string>(props: ToggleGroupProps<Value>) => React.ReactNode
  }
}

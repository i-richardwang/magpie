import type { Button } from '@base-ui/react/button'

// A small button that copies a value it is given, in every style: Base UI's Button, shown as
// an icon alone, set beside what it copies (the end of a line of code, a row's key). What a
// press does, how it is told and how long the copy stays fresh are the contract's (copy.ts).

/**
 * Base UI's Button, so it takes what that takes, less what would redraw it and less the name
 * and the content, which `label` decides. A press copies `value` after running the caller's
 * `onClick`, if any.
 */
export interface CopyButtonProps
  extends Omit<
    Button.Props,
    'className' | 'style' | 'render' | 'nativeButton' | 'focusableWhenDisabled' | 'children' | 'aria-label' | 'value'
  > {
  /** What is copied, whole. */
  value: string
  /**
   * What the value is, in a few words ("Install command", "API key"): the button is named by
   * it (`Labels.copy`, "Copy API key"), shows that name in a tooltip, and the toast says it.
   */
  label: string
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

declare module './components' {
  interface Contract {
    CopyButton: CopyButtonProps
  }
}

// A value to take elsewhere rather than type (a command to run on another computer, a key, a
// link to share), in every style: shown on its own, whole where it fits, and cut short or
// scrolled where it does not, as the style draws it, with the button that copies it whole.
// Its label is not drawn: the page around it says what it is. The value is read out with that
// button, as its name or its description, so a screen reader hears what a press copies.
// Copying is the contract's (copy.ts): a toast says it is done, or that it failed.

export interface CopyFieldProps {
  /**
   * What the value is, in a few words ("Install command"). No style shows it: it names the
   * button that copies the value (`Labels.copy`, "Copy Install command") for a screen reader,
   * and the toast that says the copy is done or failed.
   */
  label: string
  /** What is shown and copied. */
  value: string
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

declare module './components' {
  interface Contract {
    CopyField: CopyFieldProps
  }
}

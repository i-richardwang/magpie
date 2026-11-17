// A value to take elsewhere rather than type (a command to run on another computer, a key, a
// link to share), in every style: shown under its label, whole where it fits, and cut short or
// scrolled where it does not, as the style draws it, with the button that copies it whole.
// Copying is the contract's (copy.ts): a toast says it is done, or that it failed.

export interface CopyFieldProps {
  /**
   * What the value is, in a few words ("Install command"). Every style shows it over the
   * value, so a page reads the same whichever draws it, and names the button that copies it by
   * it (`Labels.copy`, "Copy Install command"), which holds the words the reader sees.
   */
  label: string
  /** What is shown and copied. */
  value: string
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string
}

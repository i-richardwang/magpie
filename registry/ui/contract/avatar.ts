// Someone, drawn small beside their name: in every style, their initials on a disc of the
// style's own shape, on Base UI's Avatar (the root, and the fallback, which is what Base UI
// draws initials as). It stands beside the name, which is written out where it is shown, so it
// is hidden from assistive technology: read out, it would say the name twice, or say letters.

export interface AvatarProps {
  /** Whom it stands for, as their name is written: what is drawn is its initials (`initialsOf`). */
  name: string
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

/**
 * A name's initials, as every style draws them: the first letter of each of its first two
 * words, in capitals. A name in a script with no spaces between its words gives its first
 * character.
 */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase()

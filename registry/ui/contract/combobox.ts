import { useMemo, useState } from 'react'

// One choice from many, found by typing, in every style: Base UI's Combobox, which a style
// dresses. To a keyboard and a screen reader the field is a combobox, named by the label of
// the field it is in or by `aria-label`, showing the chosen option's label. What is typed into
// it is a search, which the owner answers with the options it found (Base UI's async search):
// nothing is filtered here, and the chosen option stays listed whatever was found. The list
// opens as one types, or on the down arrow; the arrow keys move through it, Enter or a press
// chooses and closes it, and Escape closes it with the field showing the choice again. While
// the options are on their way it says it is searching, and where none were found it says
// `empty`, both politely to assistive technology. Inside a Base UI field it takes part in it.

/** One of the choices: what the owner's search found, and what is chosen. */
export interface ComboboxOption {
  /** What tells it from the others, and what a form sends for it. */
  value: string
  /** What it is called: shown in the list, and in the field once chosen. */
  label: string
  /** A line on it, under its label in the list: where it is, what kind it is. */
  detail?: string
}

export interface ComboboxProps {
  /** What the owner found for what was last typed. */
  options: ReadonlyArray<ComboboxOption>
  /** The chosen option, held by the owner; `null` while nothing is chosen. */
  value: ComboboxOption | null
  /** An option was chosen from the list, or the choice was emptied (`null`). */
  onValueChange: (value: ComboboxOption | null) => void
  /**
   * What was typed, to search for. It is asked as each key is typed, and with `''` when the
   * field is emptied, which starts a new search and leaves the choice as it is; a choice
   * writing its label into the field asks nothing.
   */
  onSearch: (term: string) => void
  /** While the options for what was typed are on their way. */
  searching?: boolean
  /** What the list says where the search found nothing ("No one by that name"). */
  empty: string
  /** What the field shows while nothing is chosen: what to type ("Search people"). */
  placeholder?: string
  /** What the choice is of, for a combobox with no field's label to name it. */
  'aria-label'?: string
  /** It cannot be typed into, and is passed over by Tab. */
  disabled?: boolean
  /**
   * The choice may be emptied: by a button shown while there is one, for a pointer, and by
   * Escape on the field while its list is shut, for the keyboard. Neither unless given.
   */
  clearable?: boolean
  /** The name the chosen option's value is sent under with a form. */
  name?: string
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string
}

const sameOption = (a: ComboboxOption | null, b: ComboboxOption | null) =>
  a === b || (a !== null && b !== null && a.value === b.value && a.label === b.label && a.detail === b.detail)

const sameOptions = (a: ReadonlyArray<ComboboxOption>, b: ReadonlyArray<ComboboxOption>) =>
  a.length === b.length && a.every((option, index) => sameOption(option, b[index]))

/** `next`, kept as the object it was while it is `equal` to the last one. */
function useSteady<T>(next: T, equal: (a: T, b: T) => boolean): T {
  const [held, setHeld] = useState(next)
  if (held === next || equal(held, next)) return held
  setHeld(next)
  return next
}

/** The options to list: what was found, the chosen one before them where the search did not find it. */
export const withChosen = (value: ComboboxOption | null, options: ReadonlyArray<ComboboxOption>) =>
  value && !options.some((option) => option.value === value.value) ? [value, ...options] : [...options]

/**
 * What a style gives Base UI's Combobox for the owner's `value` and `options`: the choice, and
 * the items to list. Base UI tells a new choice, or a new list while nothing has been typed,
 * by reference, and writes the chosen label over the field when either changes; an owner may
 * build both afresh on every render, so each is kept as the object it was while it holds the
 * same, or each key typed would be written over.
 */
export function useComboboxItems(value: ComboboxOption | null, options: ReadonlyArray<ComboboxOption>) {
  const chosen = useSteady(value, sameOption)
  const found = useSteady(options, sameOptions)
  const items = useMemo(() => withChosen(chosen, found), [chosen, found])
  return { value: chosen, items }
}

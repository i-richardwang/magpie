import { Combobox } from '@base-ui/react/combobox'

// One choice from many, found by a search, in every style: Base UI's Combobox with its input inside
// the popup, which a style dresses. To a keyboard and a screen reader the trigger is a combobox,
// named by the label of the field it is in or by `aria-label`, reading as the chosen option's
// label, or the placeholder while nothing is chosen. Pressed, or given an arrow key, it opens a
// popup whose head is the search, the focus in it, and under it what the search found. What is
// typed there is a search, which the owner answers with the options it found (Base UI's async
// search): nothing is filtered here. As the popup opens, the chosen option is highlighted, or the
// first where none is, and as the search changes, the first option found, so Enter always takes
// one; the arrow keys move through them, Enter or a press chooses one and closes the popup, and
// Escape closes it with nothing changed. Either way the focus is back on the trigger. While the
// options are on their way it says it is searching, politely to assistive technology, and the list
// that holds them is `aria-busy`; where none were found it says `empty`, politely too. A letter
// typed on the shut trigger moves the choice to the option whose label begins with it, as a
// select's trigger does. Inside a Base UI field it takes part in it.

/** One of the choices: what the owner's search found, and what is chosen. */
export interface ComboboxOption {
  /** What tells it from the others, and what a form sends for it. */
  value: string
  /** What it is called: shown in the list, and in the trigger once chosen. */
  label: string
  /** A line on it, under its label in the list: where it is, what kind it is. */
  detail?: string | undefined
}

export interface ComboboxProps {
  /** What the owner found for the search as it stands. */
  options: ReadonlyArray<ComboboxOption>
  /** The chosen option, held by the owner; `null` while nothing is chosen. */
  value: ComboboxOption | null
  /** An option was chosen from the list, or the choice was emptied (`null`). */
  onValueChange: (value: ComboboxOption | null) => void
  /**
   * Each change to what the search holds, for the owner to search for: as each key is typed
   * into it, and `''` as the search is emptied, once the popup has closed on one, so it opens on
   * a fresh one next time, and as the choice is cleared. Opening changes nothing: the owner's
   * `options` for `''` are what the popup opens on.
   */
  onTermChange: (term: string) => void
  /** While the options for the search are on their way. */
  searching?: boolean | undefined
  /** What the list says where the search found nothing ("No one by that name"). */
  empty: string
  /** What the trigger shows while nothing is chosen ("Choose an owner"), and the search's placeholder unless `searchPlaceholder` is given. */
  placeholder?: string | undefined
  /** What the empty search shows: what to type ("Search people"). */
  searchPlaceholder?: string | undefined
  /** What the choice is of, for a combobox with no field's label to name it. */
  'aria-label'?: string | undefined
  /** It cannot be opened, and is passed over by Tab. */
  disabled?: boolean | undefined
  /**
   * The choice may be emptied: by a button by the trigger, shown while there is one, for a
   * pointer, and by Backspace or Delete on the trigger, for the keyboard. Neither unless given.
   */
  clearable?: boolean | undefined
  /** The name the chosen option's value is sent under with a form. */
  name?: string | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/**
 * Base UI's highlight of the first option as the list opens and as the search changes
 * (`autoHighlight="always"`), which its Combobox runs as its Autocomplete does, though the
 * Combobox's own type names only `true`, the highlight as the search changes.
 */
const LIT_AS_IT_OPENS = { autoHighlight: 'always' } as unknown as Pick<
  Combobox.Root.Props<ComboboxOption>,
  'autoHighlight'
>

/**
 * Base UI's Combobox root as the contract has it, which a style draws its Combobox's parts
 * inside: the owner's `options` as they come, nothing filtered here; an option told from the
 * others by its value and shown by its label; the chosen one highlighted as it opens, or the
 * first, and the first found as the search changes, so Enter takes it; and the owner asked to
 * search as each key is typed, and with `''` as the search is emptied, by Clear or as the popup
 * closes.
 */
export function ComboboxRoot(
  props: Pick<ComboboxProps, 'options' | 'value' | 'onValueChange' | 'onTermChange' | 'disabled' | 'name'> & {
    children: React.ReactNode
  },
) {
  const { options, value, onValueChange, onTermChange, disabled, name, children } = props
  return (
    <Combobox.Root
      items={options}
      value={value}
      onValueChange={(next) => onValueChange(next)}
      onInputValueChange={(typed, { reason }) => {
        if (reason === 'input-change' || reason === 'input-clear' || reason === 'clear-press') onTermChange(typed)
      }}
      itemToStringLabel={(option: ComboboxOption) => option.label}
      itemToStringValue={(option: ComboboxOption) => option.value}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
      {...LIT_AS_IT_OPENS}
      disabled={disabled}
      name={name}
    >
      {children}
    </Combobox.Root>
  )
}

import { Autocomplete } from '@base-ui/react/autocomplete'
import { useEffect, useState } from 'react'

import { composing } from './typing'

// A line of text with suggestions offered under it, in every style: Base UI's Autocomplete, which a
// style dresses. Its value is the text, whatever is typed: a suggestion only fills it in. To a
// keyboard and a screen reader the field is a combobox, named by the label of the field it is in or
// by `aria-label`. What is typed is reported as it is typed, and the owner answers with the
// suggestions for it (Base UI's async search): nothing is filtered here. The list opens as one
// types, on a press on the field, or on the down arrow, while there is something in it, its first
// suggestion lit; the arrow keys move the light, and Enter or a press puts the lit suggestion's
// text in the field and closes it. Escape closes it with the text as it was, and the text typed is
// what Enter keeps once the list is shut; Escape on the shut list empties the field, as Base UI's
// does, and a popup it is in stays open for the next, unless the key is the input method's, ending
// a word it composes. The list opens only for someone still in the field: suggestions that come
// once they have left open nothing. While the suggestions are on their way it says it is searching,
// politely to assistive technology, and the list that holds them is `aria-busy`; where there are
// none it says `empty`, if given, politely too. Inside a Base UI field it takes part in it.

/** One suggestion: what it fills in, and how it is listed. */
export interface AutocompleteOption {
  /** The text it puts in the field. */
  value: string
  /** What the list shows for it, where that is not the text itself. */
  label?: string | undefined
  /** A line on it, under what the list shows: where it is from, what kind it is. */
  detail?: string | undefined
  /** What stands for it before what the list shows (its kind's icon), which the style sizes; drawn only. */
  icon?: React.ReactNode | undefined
}

export interface AutocompleteProps {
  /** The suggestions the owner has for what is typed. */
  options: ReadonlyArray<AutocompleteOption>
  /** The text, held by the owner. */
  value?: string | undefined
  /** The text at first, where the field holds its own; empty unless given. */
  defaultValue?: string | undefined
  /** The text changed, typed or filled in by a suggestion: the whole of it. */
  onValueChange?: ((value: string) => void) | undefined
  /** While the suggestions for what was typed are on their way. */
  searching?: boolean | undefined
  /** What the list says where there are no suggestions; unless given, the list stays shut. */
  empty?: string | undefined
  /** What heads the list, naming what its suggestions are ("Knowledge files"), which names the list to a screen reader too. */
  heading?: string | undefined
  /** What the field shows while it is empty: what to type. */
  placeholder?: string | undefined
  /** What the text is, for an autocomplete with no field's label to name it. */
  'aria-label'?: string | undefined
  /** It cannot be typed into, and is passed over by Tab. */
  disabled?: boolean | undefined
  /** The name the text is sent under with a form. */
  name?: string | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/**
 * Base UI's Autocomplete root as the contract has it, which a style draws its Autocomplete's
 * parts inside: the owner's `options` as they come, nothing filtered here, each filling in its
 * `value`; the list opened by typing, a press on the field or the down arrow, its first
 * suggestion lit as it opens and as the suggestions change, the light kept where the pointer
 * left it; and kept shut while it would show nothing (no suggestions, no search under way, no
 * `empty` to say), where Base UI's own would open on an empty one. A list asked for while it
 * would show nothing is shown once it has something only while the field it was asked in still
 * has the focus: Base UI, whose list is shut, does not hear the field left. An Escape that ends
 * a composition leaves the text as it is; one that empties the field holds back its default, so
 * a popup round it stays open (`innermostEscape`).
 */
export function AutocompleteRoot(
  props: Pick<
    AutocompleteProps,
    'options' | 'value' | 'defaultValue' | 'onValueChange' | 'searching' | 'empty' | 'disabled' | 'name'
  > & { children: React.ReactNode },
) {
  const { options, value, defaultValue, onValueChange, searching = false, empty, disabled, name, children } = props
  // The field the list was asked for in, until it is left.
  const [askedIn, setAskedIn] = useState<EventTarget | null>(null)
  const showing = options.length > 0 || searching || empty !== undefined
  const open = askedIn !== null && showing
  useEffect(() => {
    if (!(askedIn instanceof HTMLElement) || open) return
    const left = () => setAskedIn(null)
    askedIn.addEventListener('focusout', left)
    return () => askedIn.removeEventListener('focusout', left)
  }, [askedIn, open])
  return (
    <Autocomplete.Root
      items={options}
      value={value}
      defaultValue={defaultValue}
      onValueChange={(text, details) => {
        const { reason, event } = details
        if (reason === 'escape-key' && composing(event)) return details.cancel()
        // An Escape that empties the field is the field's, not the popup's it is in.
        if (reason === 'escape-key' && event.target instanceof HTMLInputElement && event.target.value !== '')
          event.preventDefault()
        onValueChange?.(text)
      }}
      itemToStringValue={(option: AutocompleteOption) => option.value}
      filter={null}
      open={open}
      onOpenChange={(next, details) => setAskedIn(next ? details.event.target : null)}
      openOnInputClick
      autoHighlight="always"
      keepHighlight
      disabled={disabled}
      name={name}
    >
      {children}
    </Autocomplete.Root>
  )
}

declare module './components' {
  interface Contract {
    Autocomplete: AutocompleteProps
  }
}

import { Input as BaseInput } from '@base-ui/react/input'

import type { InputProps } from '../contract/input'

/**
 * What is typed into, and the Select, Combobox and Autocomplete fields drawn as one: edged in
 * red once its field finds it wrong, faded while disabled (the field utility). Words longer than
 * it are cut short with an ellipsis while it is left.
 */
export const FIELD_INPUT = 'field own:h-9 own:w-full rounded-xl px-3 text-ellipsis text-body text-ink'

/**
 * A field and its placeholder drawn over it, one on the other (FieldPlaceholder). The browser
 * cuts a field's own placeholder short with an ellipsis only while the field is left, and at
 * the letter while it has the caret, as a search in a popup always has; drawn over it, the
 * placeholder is cut as the field's words are, wherever the caret is.
 */
export const PLACEHOLDER_STACK = 'grid grid-cols-[minmax(0,1fr)] *:col-start-1 *:row-start-1'

/** The field in a PLACEHOLDER_STACK: its own placeholder kept, for what it says and to tell when it shows, but unseen. */
export const PLACEHELD = 'peer placeholder:text-transparent'

/**
 * A field's placeholder, after the field in a PLACEHOLDER_STACK and shown while the field shows
 * its own, cut short with an ellipsis where it runs past the field, and faded with it while it
 * is disabled. It is drawn as the browser draws a field's own: as generated content, which a
 * search of the page does not find nor a copy of it take, and on the line the browser holds a
 * field's own placeholder to (normal, whatever line the field sets), so the two land on the same
 * pixel wherever the field stands. `className` sets it in as far as the field sets its words in
 * (a transparent border for the field's edge, its padding), in the field's type where the field
 * sets its own, and colours it as the field's placeholder.
 */
export function FieldPlaceholder({ text, className }: { text: string | undefined; className: string }) {
  if (!text) return null
  return (
    <span
      aria-hidden="true"
      data-placeholder={text}
      className={`pointer-events-none invisible flex own:min-w-0 items-center peer-placeholder-shown:visible peer-disabled:opacity-60 before:min-w-0 before:truncate before:leading-[normal] before:content-[attr(data-placeholder)] ${className}`}
    />
  )
}

/** An Input's placeholder, in its edge and padding, in the secondary ink. */
const INPUT_PLACEHOLDER = 'border border-transparent px-3 text-body text-ink-2'

/**
 * A line of text, labelled by the SettingRow or Field it is in. It is placed by the box it and
 * its placeholder stand in, as wide as its place and 36px tall unless given a size, which it
 * fills.
 */
export function Input(props: InputProps) {
  const { className = '', placeholder, ...rest } = props
  return (
    <span className={`${PLACEHOLDER_STACK} own:h-9 own:w-full ${className}`}>
      <BaseInput {...rest} placeholder={placeholder} className={`${FIELD_INPUT} h-full ${PLACEHELD}`} />
      <FieldPlaceholder text={placeholder} className={INPUT_PLACEHOLDER} />
    </span>
  )
}

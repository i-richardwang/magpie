import { Field as BaseField } from '@base-ui/react/field'

import type { TextareaProps } from '../contract/textarea'

/**
 * Text of several lines, in the same well as a line of text (the field utility): its edge, its
 * glow under the pointer and in focus, red once its field finds it wrong, faded while disabled.
 * It is as tall as its `rows`, and not resized by hand.
 */
export function Textarea(props: TextareaProps) {
  const { className = '', value, defaultValue, onValueChange, disabled, id, name, autoFocus, ...rest } = props
  return (
    // Base UI's field control, rendered as a textarea, so the field around it names, describes and judges it.
    <BaseField.Control
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      id={id}
      name={name}
      autoFocus={autoFocus}
      className={`field block w-full resize-none rounded-xl px-3 py-2 text-body text-ink placeholder:text-ink-2 ${className}`}
      render={<textarea {...rest} />}
    />
  )
}

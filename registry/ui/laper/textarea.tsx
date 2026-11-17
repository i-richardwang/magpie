import { Field as BaseField } from '@base-ui/react/field'

import type { TextareaProps } from '../contract/textarea'

/**
 * Text of several lines, as Laper's project settings take a description: a well in the tray's
 * grey, edged by the line on 8px corners, its lines 13px on a 1.5 leading 8px from its top and
 * bottom, never dragged taller. In focus its edge turns the brand's green with a 2px ring of it
 * at 30%, the edge easing over 150ms; it does not answer the pointer. Red once its field finds
 * it wrong, the ring red in focus; faded to 60% under the not-allowed cursor while disabled. As
 * tall as its `rows`; given none, three lines, as Laper's.
 */
export function Textarea(props: TextareaProps) {
  const { className = '', value, defaultValue, onValueChange, disabled, id, name, autoFocus, rows = 3, ...rest } = props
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
      className={`block w-full resize-none rounded-lg border border-line bg-tray px-3 py-2 text-body text-ink transition-colors duration-(--duration-fast) ease-standard placeholder:text-ink-2 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none not-data-invalid:focus:border-brand data-invalid:border-danger data-invalid:focus-visible:ring-danger/30 data-disabled:cursor-not-allowed data-disabled:opacity-60 ${className}`}
      render={<textarea rows={rows} {...rest} />}
    />
  )
}

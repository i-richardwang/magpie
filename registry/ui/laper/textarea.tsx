import { Field as BaseField } from '@base-ui/react/field'

import type { TextareaProps } from '../contract/textarea'
import { splitTextareaProps } from '../contract/textarea'

/**
 * Text of several lines, as Laper's TextArea (its gallery's, and a profile's bio): the Input's
 * bright well on 12px corners (the field utility, with its green edge and glow under the
 * pointer and in focus, red once its field finds it wrong, faded while disabled), its lines
 * 13px on a relaxed leading, 12px in from the sides and 8px from the top and bottom, dragged
 * taller by its corner. As tall as its `rows`; given none, three lines, as Laper's.
 */
export function Textarea(props: TextareaProps) {
  const { control, textarea, className = '' } = splitTextareaProps(props)
  const { rows = 3, ...rest } = textarea
  return (
    // Base UI's field control, rendered as a textarea, so the field around it names, describes and judges it.
    <BaseField.Control
      {...control}
      className={`field block own:w-full resize-y rounded-xl px-3 py-2 text-body leading-relaxed text-ink placeholder:text-ink-2 ${className}`}
      render={<textarea rows={rows} {...rest} />}
    />
  )
}

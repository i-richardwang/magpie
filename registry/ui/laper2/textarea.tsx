import { Field as BaseField } from '@base-ui/react/field'
import { clsx } from 'clsx'

import type { TextareaProps } from '../contract/textarea'
import { splitTextareaProps } from '../contract/textarea'

// Text of several lines, as Laper's Textarea: the textarea is itself the input's shell
// (styles/laper2/parts/input.css), lit as an Input is, with styles/laper2/components/
// textarea.css: its lines on a relaxed leading, at least 80px tall, as tall as its `rows`
// where they ask for more, and dragged taller by its corner.

export function Textarea(props: TextareaProps) {
  const { control, textarea, className } = splitTextareaProps(props)
  return (
    // Base UI's field control, rendered as a textarea, so the field around it names, describes and judges it.
    <BaseField.Control
      {...control}
      className={clsx('laper2-input laper2-textarea', className)}
      render={<textarea {...textarea} />}
    />
  )
}

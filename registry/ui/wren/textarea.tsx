import { Field as BaseField } from '@base-ui/react/field'
import { clsx } from 'clsx'

import type { TextareaProps as ContractProps } from '../contract/textarea'
import { inputShell } from './input'

// Text of several lines, drawn in the input's shell (styles/wren/components/input.css) with
// styles/wren/components/textarea.css: as tall as its `rows`, two lines where none are given,
// and never resized by hand. Grown to fit what is typed where `autoSize` asks.

/** The contract's Textarea, and how it grows with what is typed. */
export type TextareaProps = ContractProps & {
  /** Grows with what is typed, from `minRows` lines (two unless given) up to `maxRows`, then scrolls. */
  autoSize?: { minRows?: number; maxRows?: number }
}

export function Textarea(props: TextareaProps) {
  const { autoSize, className, value, defaultValue, onValueChange, disabled, id, name, autoFocus, rows, ...rest } =
    props
  const bounds = {
    '--wren-textarea-min-rows': autoSize?.minRows ?? rows,
    '--wren-textarea-max-height': autoSize?.maxRows && `calc(1.5em * ${autoSize.maxRows})`,
  }
  return (
    <div
      className={clsx(inputShell('md'), 'wren-textarea', autoSize && 'wren-textarea-auto-size', className)}
      style={bounds as React.CSSProperties}
    >
      {/* Base UI's field control, rendered as a textarea, so the field around it names, describes and judges it. */}
      <BaseField.Control
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        id={id}
        name={name}
        autoFocus={autoFocus}
        className="wren-input-control"
        render={<textarea rows={rows} {...rest} />}
      />
    </div>
  )
}

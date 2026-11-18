import { Input as BaseInput } from '@base-ui/react/input'
import { clsx } from 'clsx'

import type { InputProps as ContractProps } from '../contract/input'

// A line of text to type, drawn by styles/wren/components/input.css: a shell around Base UI's
// input, edged on a light page and filled on a dark one, which lights its edge while the
// input inside it has focus and turns it to the danger colour once its field finds it wrong.
// The number, password and multi-line fields are drawn in the same shell.

const SIZES = {
  sm: 'wren-input-sm',
  md: 'wren-input-md',
  lg: 'wren-input-lg',
}

export type InputSize = keyof typeof SIZES

/** The classes of the shell, in a size: worn by every field typed into, the input's control inside it. */
export const inputShell = (size: InputSize) => clsx('wren-input', SIZES[size])

/** The contract's Input, in wren's three sizes, with what may stand inside the shell at either end. */
export type InputProps = ContractProps & {
  /** `md` unless given. */
  size?: InputSize | undefined
  /** What stands before what is typed, and after it: an icon, a unit. */
  prefix?: React.ReactNode | undefined
  suffix?: React.ReactNode | undefined
}

export function Input(props: InputProps) {
  const { size = 'md', prefix, suffix, className, ...rest } = props
  return (
    // The shell is what is seen and placed; the input fills it, so a press on it lands there.
    <div className={clsx(inputShell(size), className)}>
      {prefix && <span className="wren-input-slot">{prefix}</span>}
      <BaseInput {...rest} className="wren-input-control" />
      {suffix && <span className="wren-input-slot">{suffix}</span>}
    </div>
  )
}

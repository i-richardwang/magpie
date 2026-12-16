import { Input as BaseInput } from '@base-ui/react/input'
import { clsx } from 'clsx'

import type { InputProps as ContractProps } from '../contract/input'

// A line of text to type, drawn by styles/laper2/parts/input.css as Laper's Input: a flat shell
// round Base UI's input, its edge turning the brand's and the brand's glow spreading round it
// under the pointer and in focus, in Laper's three heights. Every field typed into is drawn in
// the same shell: the number, password, search and multi-line fields and the one suggestions
// open under. Each but the multi-line one, whose placeholder wraps, draws its placeholder over
// its input (InputStack), cut with an ellipsis wherever the caret is.

const SIZES = {
  sm: 'laper2-input-sm',
  md: 'laper2-input-md',
  lg: 'laper2-input-lg',
}

/** Laper's input heights: 28px, 32px and 36px. */
export type InputSize = keyof typeof SIZES

/** The classes of the shell, in a size: worn by every field typed into, the input's control inside it. */
export const inputShell = (size: InputSize) => clsx('laper2-input', SIZES[size])

/**
 * A field's input, given as `children`, with its placeholder drawn over it, one on the other,
 * shown while the input shows its own: what is typed hides it however the input is held. The
 * input keeps its own placeholder, unseen, for what it says to assistive technology. Where
 * the input stands in a shell, this is what takes the shell's room, as a field's input does;
 * a field that draws no shell stands it on its own line.
 */
export function InputStack({ placeholder, children }: { placeholder?: string | undefined; children: React.ReactNode }) {
  return (
    <span className="laper2-input-stack">
      {children}
      {placeholder && <span aria-hidden="true" data-placeholder={placeholder} className="laper2-input-placeholder" />}
    </span>
  )
}

/** The contract's Input, in Laper's three heights. */
export type InputProps = ContractProps & {
  /** `md`, 32px, unless given. */
  size?: InputSize | undefined
}

export function Input(props: InputProps) {
  const { size = 'md', className, ...rest } = props
  return (
    // The shell is what is seen and placed; the input takes all of its room inside its inset.
    <div className={clsx(inputShell(size), className)}>
      <InputStack placeholder={rest.placeholder}>
        <BaseInput {...rest} className="laper2-input-control" />
      </InputStack>
    </div>
  )
}

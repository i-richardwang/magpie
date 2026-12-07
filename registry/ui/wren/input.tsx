import { Input as BaseInput } from '@base-ui/react/input'
import { clsx } from 'clsx'

import type { InputProps as ContractProps } from '../contract/input'
import { Truncate, TruncateTrigger } from './truncate'

// A line of text to type, drawn by styles/wren/parts/input.css: a shell around Base UI's input,
// edged on a light page and filled on a dark one, which lights its edge while the input inside
// it has focus and turns it to the danger colour once its field finds it wrong. Every field
// typed into is drawn in the same shell: the number, password, search and multi-line fields and
// the one suggestions open under. Each but the multi-line one, whose placeholder wraps, draws its
// placeholder over its input (InputStack), cut with an ellipsis wherever the caret is.

const SIZES = {
  sm: 'wren-input-sm',
  md: 'wren-input-md',
  lg: 'wren-input-lg',
}

export type InputSize = keyof typeof SIZES

/** The classes of the shell, in a size: worn by every field typed into, the input's control inside it. */
export const inputShell = (size: InputSize) => clsx('wren-input', SIZES[size])

/** Whether what stands beside the control is words alone, a unit or a label, rather than an icon. */
const isWords = (content: React.ReactNode) => typeof content === 'string' || typeof content === 'number'

/**
 * A slot beside the control, for what it holds: its classes, and that as it stands there, an icon
 * as it is given, or words on one line, cut where the shell has no room for them. The slot is a
 * child of the shell, where it takes its room.
 */
export function inputSlot(content: React.ReactNode) {
  return isWords(content)
    ? { className: 'wren-input-slot wren-input-slot-text', content: <Truncate>{content}</Truncate> }
    : { className: 'wren-input-slot', content }
}

/** A slot beside the control (`inputSlot`), holding what it is given. */
export function InputSlot({ children }: { children: React.ReactNode }) {
  const slot = inputSlot(children)
  return <span className={slot.className}>{slot.content}</span>
}

/**
 * A field's input, given as `children`, with its placeholder drawn over it, one on the other,
 * shown while the input shows its own: what is typed hides it however the input is held. The
 * input keeps its own placeholder, unseen, for what it says to assistive technology. Where
 * the input stands in a shell, this is what takes the shell's room, as a field's input does;
 * a field that draws no shell stands it on its own line.
 */
export function InputStack({ placeholder, children }: { placeholder?: string | undefined; children: React.ReactNode }) {
  return (
    <span className="wren-input-stack">
      {children}
      {placeholder && <span aria-hidden="true" data-placeholder={placeholder} className="wren-input-placeholder" />}
    </span>
  )
}

/**
 * The shell, given what stands in its slots: where that is words, the shell shows them whole
 * while they are cut, as the pointer rests on it or the keys bring the focus into it.
 */
export function inputEnds(ends: readonly React.ReactNode[], shell: React.ReactElement) {
  return ends.some(isWords) ? <TruncateTrigger>{shell}</TruncateTrigger> : shell
}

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
  return inputEnds(
    [prefix, suffix],
    // The shell is what is seen and placed; the input fills it, so a press on it lands there.
    <div className={clsx(inputShell(size), className)}>
      {prefix && <InputSlot>{prefix}</InputSlot>}
      <InputStack placeholder={rest.placeholder}>
        <BaseInput {...rest} className="wren-input-control" />
      </InputStack>
      {suffix && <InputSlot>{suffix}</InputSlot>}
    </div>,
  )
}

import { Input as BaseInput } from '@base-ui/react/input'

import type { InputProps } from '../contract/input'

/**
 * What is typed into, and the Select, Combobox and Autocomplete fields drawn as one: edged in
 * red once its field finds it wrong, faded while disabled (the field utility).
 */
export const FIELD_INPUT = 'field h-9 w-full rounded-xl px-3 text-body text-ink placeholder:text-ink-2'

/** A line of text, labelled by the SettingRow or Field it is in. */
export function Input(props: InputProps) {
  const { className = '', ...rest } = props
  return <BaseInput {...rest} className={`${FIELD_INPUT} ${className}`} />
}

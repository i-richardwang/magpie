import type { InputProps } from './input'

/**
 * A password, in every style: an Input whose text is hidden, with a button at its end that
 * shows it while pressed (named by the labels' `showPassword`, its state read out as pressed
 * or not). Only the input's `type` changes, so a password manager finds it as it would any
 * password field: say which password it is with `autoComplete` (`current-password`,
 * `new-password`), which reaches the input as it is given. Its ref is the input.
 */
export type PasswordInputProps = Omit<InputProps, 'type'>

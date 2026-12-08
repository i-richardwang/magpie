import { Input as BaseInput } from '@base-ui/react/input'
import { Toggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'
import { Eye, EyeOff } from 'lucide-react'

import type { PasswordInputProps as ContractProps } from '../contract/password-input'
import { usePasswordToggle } from '../contract/password-input'
import type { InputProps } from './input'
import { InputSlot, InputStack, inputEnds, inputShell } from './input'

// A password, drawn in the input's shell (styles/wren/parts/input.css) with
// styles/wren/components/password-input.css: at the shell's end an eye, open while what is
// typed is shown and struck through while it is hidden. The eye is Base UI's toggle, reached
// by the keyboard after the input, read out as pressed while the password shows, and off while
// the input is.

/** The contract's PasswordInput, in the input's sizes, with what may stand before what is typed. */
export type PasswordInputProps = ContractProps & Pick<InputProps, 'size' | 'prefix'>

export function PasswordInput(props: PasswordInputProps) {
  const { size = 'md', prefix, className, ...rest } = props
  const { shown, type, toggle } = usePasswordToggle()
  return inputEnds(
    [prefix],
    <div className={clsx(inputShell(size), className)}>
      {prefix && <InputSlot>{prefix}</InputSlot>}
      <BaseInput
        {...rest}
        type={type}
        className="wren-input-control"
        render={(input, state) => (
          <>
            <InputStack placeholder={rest.placeholder}>
              <input {...input} />
            </InputStack>
            <span className="wren-input-slot">
              <Toggle {...toggle(state)} className="wren-password-input-toggle">
                {shown ? <Eye aria-hidden="true" size={16} /> : <EyeOff aria-hidden="true" size={16} />}
              </Toggle>
            </span>
          </>
        )}
      />
    </div>,
  )
}

import { Input as BaseInput } from '@base-ui/react/input'
import { Toggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'
import { Eye, EyeOff } from 'lucide-react'

import type { PasswordInputProps as ContractProps } from '../contract/password-input'
import { usePasswordToggle } from '../contract/password-input'
import type { InputProps } from './input'
import { InputStack, inputShell } from './input'

// A password, drawn in the input's shell (styles/laper2/parts/input.css) at an Input's heights,
// with styles/laper2/components/password-input.css: at its end the eye of Laper's sign-in
// password field, open while what is typed is hidden and struck through while it shows. The eye
// is Base UI's toggle, reached by the keyboard after the input, read out as pressed while the
// password shows, and off while the input is.

/** The contract's PasswordInput, in the input's sizes. */
export type PasswordInputProps = ContractProps & Pick<InputProps, 'size'>

export function PasswordInput(props: PasswordInputProps) {
  const { size = 'md', className, ...rest } = props
  const { shown, type, toggle } = usePasswordToggle()
  return (
    <div className={clsx(inputShell(size), 'laper2-password-input', className)}>
      <BaseInput
        {...rest}
        type={type}
        className="laper2-input-control"
        render={(input, state) => (
          <>
            <InputStack placeholder={rest.placeholder}>
              <input {...input} />
            </InputStack>
            <Toggle {...toggle(state)} className="laper2-password-input-toggle">
              {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Toggle>
          </>
        )}
      />
    </div>
  )
}

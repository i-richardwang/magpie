import { Toggle } from '@base-ui/react/toggle'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PasswordInputProps as ContractProps } from '../contract/password-input'
import type { InputProps } from './input'
import { Input } from './input'

// A password, drawn as wren's input is with styles/wren/components/password-input.css: at the
// shell's end an eye, open while what is typed is shown and struck through while it is hidden.
// The eye is Base UI's toggle, reached by the keyboard after the input, and read out as pressed
// while the password shows.

/** The contract's PasswordInput, in the input's sizes, with what may stand before what is typed. */
export type PasswordInputProps = ContractProps & Pick<InputProps, 'size' | 'prefix'>

export function PasswordInput(props: PasswordInputProps) {
  const labels = useLabels()
  const [shown, setShown] = useState(false)
  return (
    <Input
      {...props}
      type={shown ? 'text' : 'password'}
      suffix={
        <Toggle
          pressed={shown}
          onPressedChange={setShown}
          disabled={props.disabled}
          aria-label={labels.showPassword}
          className="wren-password-input-toggle"
        >
          {shown ? <Eye aria-hidden="true" size={16} /> : <EyeOff aria-hidden="true" size={16} />}
        </Toggle>
      }
    />
  )
}

import { Input as BaseInput } from '@base-ui/react/input'
import { Toggle } from '@base-ui/react/toggle'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PasswordInputProps } from '../contract/password-input'
import { Icon } from './icons'
import { FIELD_INPUT } from './input'

/** An eye: what is typed is shown. Laper has none; drawn on its grid. */
function EyeIcon(props: { className?: string }) {
  return (
    <Icon {...props}>
      <path d="M2.5 12C4.5 7.5 8 5 12 5s7.5 2.5 9.5 7c-2 4.5-5.5 7-9.5 7s-7.5-2.5-9.5-7Z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  )
}

/** An eye struck through: what is typed is hidden. Laper has none; drawn on its grid. */
function EyeOffIcon(props: { className?: string }) {
  return (
    <Icon {...props}>
      <path d="M10 5.2c.6-.1 1.3-.2 2-.2 4 0 7.5 2.5 9.5 7-.5 1.1-1.1 2.1-1.8 3m-3.3 2.9C15 18.6 13.5 19 12 19c-4 0-7.5-2.5-9.5-7 1-2.2 2.3-3.9 3.9-5.1M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </Icon>
  )
}

/**
 * A password in the field's well, and at its end the round button that shows it while
 * pressed, grey and ink under the pointer as a search's clear button is: an eye, open while
 * what is typed is shown and struck through while it is hidden. The button is Base UI's
 * toggle, reached by the keyboard after the field, and read out as pressed while it shows.
 */
export function PasswordInput(props: PasswordInputProps) {
  const { className = '', ...rest } = props
  const labels = useLabels()
  const [shown, setShown] = useState(false)
  return (
    <div className={`relative ${className}`}>
      <BaseInput {...rest} type={shown ? 'text' : 'password'} className={`${FIELD_INPUT} pr-9`} />
      <span className="absolute inset-y-0 right-1 flex items-center text-ink-2">
        <Toggle
          pressed={shown}
          onPressedChange={setShown}
          disabled={props.disabled}
          aria-label={labels.showPassword}
          className="flex size-7 cursor-pointer items-center justify-center rounded-lg transition-colors duration-(--duration-fast) ease-standard hover:text-ink data-disabled:cursor-not-allowed data-disabled:opacity-60 data-disabled:hover:text-ink-2"
        >
          {shown ? <EyeIcon className="size-3.5" /> : <EyeOffIcon className="size-3.5" />}
        </Toggle>
      </span>
    </div>
  )
}

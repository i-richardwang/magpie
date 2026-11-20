import { Input as BaseInput } from '@base-ui/react/input'
import { Toggle } from '@base-ui/react/toggle'

import type { PasswordInputProps } from '../contract/password-input'
import { usePasswordToggle } from '../contract/password-input'
import { EyeIcon, EyeOffIcon } from './icons'

/**
 * A password as Laper's sign-in form takes one: the field's well (its green edge and glow
 * under the pointer and in focus) 48px tall, 44px on a wide screen, on 24px corners, the text
 * 13px in medium weight 14px in; and 12px from its end the form's eye: 20px,
 * grey, ink under the pointer; open while what is typed is hidden, struck through while it is
 * shown. The text stops 40px from the end, short of the eye. The eye is Base UI's toggle,
 * reached by the keyboard after the field, read out as pressed while it shows, and off while
 * the field is.
 */
export function PasswordInput(props: PasswordInputProps) {
  const { className = '', ...rest } = props
  const { shown, type, toggle } = usePasswordToggle()
  return (
    <div className={`relative ${className}`}>
      <BaseInput
        {...rest}
        type={type}
        className="field h-12 w-full rounded-2xl px-3.5 pr-10 text-body font-medium text-ink placeholder:text-ink-2 lg:h-11"
        render={(input, state) => (
          <>
            <input {...input} />
            <Toggle
              {...toggle(state)}
              className="absolute top-1/2 right-3 flex -translate-y-1/2 text-ink-2 transition-colors duration-(--duration-fast) ease-standard not-data-disabled:hover:text-ink data-disabled:cursor-not-allowed data-disabled:opacity-60"
            >
              {shown ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
            </Toggle>
          </>
        )}
      />
    </div>
  )
}

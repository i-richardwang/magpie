import { Input as BaseInput } from '@base-ui/react/input'
import { Toggle } from '@base-ui/react/toggle'

import type { PasswordInputProps } from '../contract/password-input'
import { usePasswordToggle } from '../contract/password-input'
import { Icon } from './icons'

/** An eye: what is typed is hidden, and pressing shows it. Laper: eye-on. */
function EyeIcon(props: { className?: string | undefined }) {
  return (
    <Icon {...props}>
      <path d="M21 12c0 2-3.5 7-9 7s-9-5-9-7 3.5-7 9-7 9 5 9 7Z" />
      <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </Icon>
  )
}

/** An eye struck through: what is typed is shown, and pressing hides it. Laper: eye-off. */
function EyeOffIcon(props: { className?: string | undefined }) {
  return (
    <Icon {...props}>
      <path d="M20.078 9.578c.6.935.922 1.816.922 2.422 0 2-3.5 7-9 7q-.647 0-1.255-.088m6.548-12.205C15.867 5.712 14.076 5 12 5c-5.5 0-9 5-9 7 0 1.245 1.356 3.653 3.707 5.293M17.293 6.707 22 2m-4.707 4.707L14.12 9.88m-7.414 7.414L2 22m4.707-4.707L9.88 14.12m0 0a3 3 0 1 1 4.243-4.243M9.88 14.12l4.24-4.24" />
    </Icon>
  )
}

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
              className="absolute top-1/2 right-3 flex -translate-y-1/2 text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:text-ink data-disabled:cursor-not-allowed data-disabled:opacity-60 data-disabled:hover:text-ink-2"
            >
              {shown ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
            </Toggle>
          </>
        )}
      />
    </div>
  )
}

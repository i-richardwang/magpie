import { Input as BaseInput } from '@base-ui/react/input'
import { Toggle } from '@base-ui/react/toggle'

import type { PasswordInputProps } from '../contract/password-input'
import { usePasswordToggle } from '../contract/password-input'
import { EyeIcon, EyeOffIcon } from './icons'
import { FIELD_INPUT, FieldPlaceholder, PLACEHELD, PLACEHOLDER_STACK } from './input'

/**
 * A password, drawn as Laper's Input is in every state (D121), and 12px from its end the eye of
 * Laper's password field: 20px, grey, ink under the pointer; open while what is typed is hidden,
 * struck through while it is shown. The text and the placeholder (FieldPlaceholder) stop 40px from
 * the end, short of the eye. The eye is Base UI's toggle, reached by the keyboard after the field,
 * read out as pressed while it shows, and off while the field is.
 */
export function PasswordInput(props: PasswordInputProps) {
  const { className = '', placeholder, ...rest } = props
  const { shown, type, toggle } = usePasswordToggle()
  return (
    <div className={`relative ${PLACEHOLDER_STACK} own:h-9 own:w-full ${className}`}>
      <BaseInput
        {...rest}
        type={type}
        placeholder={placeholder}
        className={`${FIELD_INPUT} h-full pr-10 ${PLACEHELD}`}
        render={(input, state) => (
          <>
            <input {...input} />
            <FieldPlaceholder
              text={placeholder}
              className="border border-transparent pr-10 pl-3 text-body text-ink-2"
            />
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

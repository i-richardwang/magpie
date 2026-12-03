import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { IconButton } from './icon-button'
import { ClipboardCheckIcon, ClipboardIcon } from './icons'
import { inText, LINE_SLOT } from './indicator'

/**
 * A button that copies, as a reply's copy button in Laper's chat (its AssistantToolbar): a
 * small IconButton, a 14px clipboard in ink with no edge, lit in the hover grey under the
 * pointer, that has a tick drawn on it in the data green while the copy is fresh, one
 * shrinking away over 150ms before the other grows in; the toast says it was copied. It is
 * named by what it copies ("Copy API key"), which shows in its tip. It stands in a LINE_SLOT,
 * so beside a value in a sentence or a cell it neither moves the words nor pushes the lines
 * apart; `className` places the slot.
 */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, className = '', ...rest } = props
  const { copied, name, control } = useCopy(value, label, onClick)
  return (
    <span ref={inText} className={`${LINE_SLOT} ${className}`}>
      <IconButton
        {...rest}
        size="sm"
        {...control}
        label={name}
        icon={
          <span className="grid size-full *:col-start-1 *:row-start-1 *:size-full *:transition-[opacity,scale] *:duration-(--duration-fast) *:ease-standard">
            <ClipboardIcon className={copied ? 'scale-60 opacity-0' : 'delay-(--duration-fast)'} />
            <ClipboardCheckIcon className={copied ? 'text-success delay-(--duration-fast)' : 'scale-60 opacity-0'} />
          </span>
        }
      />
    </span>
  )
}

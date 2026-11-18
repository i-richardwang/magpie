import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { ClipboardCheckIcon, ClipboardIcon } from './icons'
import { Tooltip } from './tooltip'

/**
 * A button that copies, as Laper's are where it copies a link or a reply: a secondary Button
 * at the medium size, an icon alone on Laper's squircle (32px tall). Its mark is a reply's
 * copy in Laper's chat (its AssistantToolbar), a clipboard that has a tick drawn on it in the
 * healthy green while the copy is fresh, one shrinking away over 150ms before the other grows
 * in; the toast says it was copied. It is named by what it copies ("Copy API key"), which
 * shows in its tip.
 */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, className, ...rest } = props
  const labels = useLabels()
  const { copied, copy } = useCopy(value, label)
  const name = labels.copy(label)
  return (
    <Tooltip content={name}>
      <Button
        {...rest}
        variant="secondary"
        size="md"
        icon={
          <span className="grid size-full *:col-start-1 *:row-start-1 *:size-full *:transition-[opacity,scale] *:duration-(--duration-fast) *:ease-standard">
            <ClipboardIcon className={copied ? 'scale-60 opacity-0' : 'delay-(--duration-fast)'} />
            <ClipboardCheckIcon className={copied ? 'text-success delay-(--duration-fast)' : 'scale-60 opacity-0'} />
          </span>
        }
        aria-label={name}
        data-copied={copied || undefined}
        onClick={(event) => {
          onClick?.(event)
          void copy()
        }}
        className={className}
      />
    </Tooltip>
  )
}

import type { TagProps } from '../contract/tag'
import { KEYCAP } from './indicator'
import { ToneDot } from './status'

/**
 * The contract's Tag, as Laper's keycap (t3): a quiet word set beside a title or a name. It
 * stands out of the line it sits on rather than heightening it, so a row with one is as tall
 * as the rows without. Its words stay grey in every tone, as Laper says a standing; a tone
 * other than `neutral` puts its dot before them.
 */
export function Tag(props: TagProps) {
  const { tone = 'neutral', icon, className = '', children, ...rest } = props
  return (
    <span {...rest} className={`${KEYCAP} -my-1 gap-1 ${className}`}>
      {tone !== 'neutral' && <ToneDot tone={tone} />}
      {icon && (
        <span aria-hidden="true" className="flex size-3 shrink-0 items-center justify-center [&>svg]:size-full">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

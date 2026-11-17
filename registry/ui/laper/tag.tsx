import type { TagProps } from '../contract/tag'
import type { Tone } from '../contract/tone'

/**
 * Each tone's edge, as Laper tints a keycap's edge in the colour of a rank (keycap-tone): the
 * status colours, the amber a step deeper on a light page (D36). Nothing to report keeps the
 * keycap's grey.
 */
const TAG_TONES = {
  neutral: '',
  info: 'keycap-tone [--tone:var(--color-info)]',
  success: 'keycap-tone [--tone:var(--color-success)]',
  warning: 'keycap-tone [--tone:var(--color-warning)]',
  danger: 'keycap-tone [--tone:var(--color-danger)]',
} satisfies Record<Tone, string>

/**
 * The contract's Tag, as Laper's keycap renders it beside a name (the sidebar's New): 24px
 * tall and at least 48 wide, 8px in, its word 14px semibold grey on a line of its own height.
 * It stands out of the line it sits on rather than heightening it, so a row with one is as tall
 * as the rows without. Its words stay grey in every tone, as Laper says a standing; a tone
 * other than `neutral` edges the keycap in its colour.
 */
export function Tag(props: TagProps) {
  const { tone = 'neutral', icon, className = '', children, ...rest } = props
  return (
    <span
      {...rest}
      className={`keycap -my-1 inline-flex h-6 min-w-12 items-center justify-center gap-1 rounded-lg px-2 text-title leading-none font-semibold whitespace-nowrap text-ink-2 select-none ${TAG_TONES[tone]} ${className}`}
    >
      {icon && (
        <span aria-hidden="true" className="flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-full">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

import type { TagProps } from '../contract/tag'
import type { Tone } from '../contract/tone'
import { Truncate } from './truncate'

/**
 * Each tone, as Laper's Tag colours its own: nothing to report on its accent grey in ink, what
 * is done in its primary green on the same grey, what to watch and what is wrong washed in
 * their colour at 10% with their words in it (tag-tint). News, which Laper's Tag has no colour
 * for, is washed in its info blue the same way. Words in a status colour are in the colour
 * itself, as Laper's are.
 */
const TAG_TONES = {
  neutral: 'bg-hover text-ink',
  info: 'tag-tint [--tag:var(--color-info)] [--tag-ink:var(--color-ink-info)]',
  success: 'bg-hover text-ink-success',
  warning: 'tag-tint [--tag:var(--color-warning)] [--tag-ink:var(--color-ink-warning)]',
  danger: 'tag-tint [--tag:var(--color-danger)] [--tag-ink:var(--color-ink-danger)]',
} satisfies Record<Tone, string>

/**
 * The contract's Tag, as Laper's Tag (its gallery's, small): a full round, 8px in from either
 * side, its words 12px regular on their own line, an icon at 12px 4px before them. Over and under
 * its words it keeps Laper's 2px, as much of it as the line it stands in leaves (it keeps the font
 * of what holds it, so 1lh is that line), so a row with one is as tall as the rows without; its
 * box is all it draws, so what lays tags out spaces them as it says. It keeps its size beside what
 * gives way (a title), but is never wider than its row: words longer than that are cut, and shown
 * whole on demand (Truncate).
 */
export function Tag(props: TagProps) {
  const { tone = 'neutral', icon, className = '', children, ...rest } = props
  return (
    <span
      {...rest}
      className={`inline-flex own:max-w-full shrink-0 items-center gap-1 rounded-full px-2 py-[clamp(0px,calc((1lh-var(--tag-words))/2),--spacing(0.5))] whitespace-nowrap [--tag-words:calc(var(--text-caption)*var(--text-caption--line-height))] ${TAG_TONES[tone]} ${className}`}
    >
      {icon && (
        <span aria-hidden="true" className="flex size-3 shrink-0 items-center justify-center [&>svg]:size-full">
          {icon}
        </span>
      )}
      <span className="min-w-0 text-caption">
        <Truncate>{children}</Truncate>
      </span>
    </span>
  )
}

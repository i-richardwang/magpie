import type { TagProps } from '../contract/tag'
import type { Tone } from '../contract/tone'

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
  warning: 'tag-tint [--tag:var(--color-notice-warning)] [--tag-ink:var(--color-ink-warning)]',
  danger: 'tag-tint [--tag:var(--color-danger)] [--tag-ink:var(--color-ink-danger)]',
} satisfies Record<Tone, string>

/**
 * The contract's Tag, as Laper's Tag (its gallery's, small): a full round, 8px by 2px inside,
 * its words 12px regular on their own line, an icon at 12px 4px before them. It stands out of
 * the line it sits on rather than heightening it, so a row with one is as tall as the rows
 * without.
 */
export function Tag(props: TagProps) {
  const { tone = 'neutral', icon, className = '', children, ...rest } = props
  return (
    <span
      {...rest}
      className={`-my-0.5 inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-caption whitespace-nowrap ${TAG_TONES[tone]} ${className}`}
    >
      {icon && (
        <span aria-hidden="true" className="flex size-3 shrink-0 items-center justify-center [&>svg]:size-full">
          {icon}
        </span>
      )}
      {children}
    </span>
  )
}

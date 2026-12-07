import type { StatusProps } from '../contract/status'
import type { Tone } from '../contract/tone'
import { INLINE_MARK } from './indicator'
import { Tooltip } from './tooltip'

/**
 * Each tone's dot: Laper's presence colours (tech-green, warning, destructive) for what is
 * healthy, to watch and wrong. News is Laper's info blue, and `neutral`, nothing to report, a
 * grey ring.
 */
const DOT_TONES = {
  neutral: 'border-[1.5px] border-ink-2',
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
} satisfies Record<Tone, string>

/** An icon in the dot's place takes the dot's colour. */
const ICON_TONES = {
  neutral: 'text-ink-2',
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
} satisfies Record<Tone, string>

/**
 * A state's dot, Laper's presence dot: 8px, round in its tone's colour, cut out of what it
 * sits on by a 2px ring of the page's colour.
 */
const dot = (tone: Tone) => `${INLINE_MARK} own:size-2 rounded-full ring-2 ring-page ${DOT_TONES[tone]}`

/** The dot beside words that say the state, drawn only. */
function ToneDot({ tone }: { tone: Tone }) {
  return <span aria-hidden="true" className={dot(tone)} />
}

/**
 * The contract's Status, as Laper's status dot with its words: the words 12px in ink, 6px after
 * a dot in the tone's colour, the colour kept for the mark (tokens.css, Status). Alone, the dot
 * is an image named by `aria-label`, and that name shows in a tooltip, as the presence dot's
 * name does.
 */
export function Status(props: StatusProps) {
  const { tone, icon, className = '', children, ...rest } = props
  if (children === undefined) {
    return (
      <Tooltip content={rest['aria-label']}>
        <span {...rest} role="img" className={`${dot(tone)} ${className}`} />
      </Tooltip>
    )
  }
  return (
    <span {...rest} className={`inline-flex items-center gap-1.5 text-caption text-ink ${className}`}>
      {icon ? (
        <span
          aria-hidden="true"
          className={`flex size-3 shrink-0 items-center justify-center [&>svg]:size-full ${ICON_TONES[tone]}`}
        >
          {icon}
        </span>
      ) : (
        <ToneDot tone={tone} />
      )}
      {children}
    </span>
  )
}

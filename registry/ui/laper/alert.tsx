import type { AlertProps } from '../contract/alert'
import type { Tone } from '../contract/tone'
import { AlertIcon, CheckIcon, Icon } from './icons'

/** A circle with an i in it: news. Laper: information-circle (its chat's info notice). */
function InfoIcon({ className }: { className?: string }) {
  return (
    <Icon className={className}>
      <path d="M12 12v4m0-7.375zM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </Icon>
  )
}

/**
 * Each tone's mark: Laper's alert-triangle for what is wrong (its danger toast) and for what to
 * watch (its chat's warning notice), its information-circle for news (its chat's info notice),
 * its check for what went well (its success toast). Nothing to report has no mark.
 */
const MARKS: Record<Exclude<Tone, 'neutral'>, typeof AlertIcon> = {
  info: InfoIcon,
  success: CheckIcon,
  warning: AlertIcon,
  danger: AlertIcon,
}

/**
 * Each tone's frame. What is wrong takes the editor's sync-error banner (notice, in the
 * destructive red); what to watch and news take a chat's warning and info capsules' colours
 * (notice-soft: the amber, the info blue); what went well and nothing to report, which no
 * notice of the app's says, take the quiet capsule a chat shows a step in (notice-plain: the
 * page's surface, the line, a neutral drop). Those drawn in a capsule's colours come in as the
 * capsules do (notice-rise); the banner simply appears.
 */
const FRAMES: Record<Tone, { frame: string; notice?: string }> = {
  danger: { frame: 'notice', notice: 'var(--color-danger)' },
  warning: { frame: 'notice-soft notice-rise', notice: 'var(--color-notice-warning)' },
  info: { frame: 'notice-soft notice-rise', notice: 'var(--color-info)' },
  success: { frame: 'notice-plain notice-rise' },
  neutral: { frame: 'notice-plain notice-rise' },
}

/** Each tone's mark takes the status colour, the amber a step deeper on a light page (D36). */
const MARK_INK: Record<Exclude<Tone, 'neutral'>, string> = {
  danger: 'text-danger',
  warning: 'text-warning',
  info: 'text-info',
  success: 'text-success',
}

/**
 * The contract's Alert, drawn as the app's one notice set over a page, its editor's word that
 * sync has failed: a frame 8px round, 16px by 10px inside, the mark (16px) by the first line,
 * and one line in ink at 12px on a relaxed leading, in the frame of its tone (FRAMES). The
 * title is that line, and the description, where there is one, a second line under it in
 * grey. The words stay in ink whatever the tone, as the banner's do; a capsule's words in its
 * tone's colour would fall under 4.5:1. The way forward stands at the lines' end, under them
 * where the frame is narrow.
 */
export function Alert(props: AlertProps) {
  const { tone = 'info', title, description, role, className = '', children } = props
  const Mark = tone === 'neutral' ? null : MARKS[tone]
  const { frame, notice } = FRAMES[tone]
  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-lg px-4 py-2.5 text-caption leading-relaxed text-ink ${frame} ${className}`}
      style={notice ? ({ '--notice': notice } as React.CSSProperties) : undefined}
    >
      {Mark && tone !== 'neutral' && <Mark className={`mt-0.5 size-4 ${MARK_INK[tone]}`} />}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-[1_1_16rem]">
          <p>{title}</p>
          {description && <p className="text-ink-2">{description}</p>}
        </div>
        {children && <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>}
      </div>
    </div>
  )
}

import { Children, isValidElement } from 'react'

import type { AlertProps } from '../contract/alert'
import { hasContent } from '../contract/content'
import type { Tone } from '../contract/tone'
import { NoticeAction } from './button'
import { AlertIcon, CheckIcon, InfoIcon } from './icons'

/**
 * Each tone's mark, in the status colour: Laper's alert-triangle for what is wrong (its danger
 * toast) and for what to watch (its chat's warning notice), its information-circle for news
 * (its chat's info notice), its check for what went well (its success toast). Nothing to report
 * takes the information-circle in the faint grey a chat's quiet capsule gives its mark.
 */
const MARKS: Record<Tone, { Icon: typeof AlertIcon; ink: string }> = {
  danger: { Icon: AlertIcon, ink: 'text-danger' },
  warning: { Icon: AlertIcon, ink: 'text-warning' },
  info: { Icon: InfoIcon, ink: 'text-info' },
  success: { Icon: CheckIcon, ink: 'text-success' },
  neutral: { Icon: InfoIcon, ink: 'text-ink-3' },
}

/**
 * Each tone's frame and colours. What is wrong takes the editor's sync-error banner (notice, in
 * the destructive red), its words in ink as the banner's are; what to watch, news and what went
 * well take a chat's capsules (notice-soft: the amber, the info blue, the data green), their
 * words in the tone's ink, as Laper's hints set theirs; nothing to report takes the quiet
 * capsule a chat shows a step in (notice-plain: the page's surface, the line, a neutral drop).
 * The capsules come in as Laper's do (notice-rise); the banner simply appears. `fill` is the
 * colour the way forward is filled in, as Laper's hint fills its button in the tone's own
 * colour (its warning and info buttons).
 */
const FRAMES: Record<Tone, { frame: string; notice?: string; ink: string; fill: string; fillInk?: string }> = {
  danger: {
    frame: 'notice text-ink',
    notice: 'var(--color-danger)',
    ink: 'var(--color-ink-danger)',
    fill: 'var(--color-danger)',
    fillInk: 'var(--color-danger-ink)',
  },
  warning: {
    frame: 'notice-soft notice-rise text-ink-warning',
    notice: 'var(--color-warning)',
    ink: 'var(--color-ink-warning)',
    fill: 'var(--color-warning)',
  },
  info: {
    frame: 'notice-soft notice-rise text-ink-info',
    notice: 'var(--color-info)',
    ink: 'var(--color-ink-info)',
    fill: 'var(--color-info)',
  },
  success: {
    frame: 'notice-soft notice-rise text-ink-success',
    notice: 'var(--color-success)',
    ink: 'var(--color-ink-success)',
    fill: 'var(--color-brand)',
  },
  neutral: { frame: 'notice-plain notice-rise text-ink', ink: 'var(--color-ink)', fill: 'var(--color-brand)' },
}

/**
 * The two shapes Laper sets a notice in. What is wrong is the editor's sync banner, as wide as
 * what it says up to 672px: 8px round, 16px by 10px inside, its words 12px on a relaxed
 * leading, its mark by their first line, the way forward at their end, under them where the
 * banner is narrow. Every other tone is a chat's hint capsule (HintBubble), as wide as what it
 * says: 16px round, 12px by 6px inside, its words 13px, its mark and the way forward on their
 * middle, just after them.
 */
const SHAPES = {
  banner: {
    frame: 'flex own:w-fit own:max-w-2xl items-start gap-2.5 rounded-lg px-4 py-2.5 text-caption leading-relaxed',
    mark: 'mt-0.5',
    actions: 'ml-auto',
  },
  capsule: {
    frame: 'inline-flex own:w-fit own:max-w-full items-center gap-2 rounded-2xl px-3 py-1.5 text-body',
    mark: '',
    actions: 'ml-1 framed:ml-auto',
  },
}

/**
 * Either shape inside a framed surface (docs/contract.md, Frames), where an edge of its own
 * would be a frame in a frame: a band (D110), its wash and mark kept, its edge and drop let go
 * (a notice draws them on open ground alone) and its coming in too, as wide as what holds it,
 * the way forward at its end. In padded content it keeps the padding, rounded concentric with
 * the frame (--box-radius). Directly among a frame's rows, it is one of them: as far in as they
 * are, ruled by the frame from the row before it as they are (base.css), square but where it
 * heads or ends the frame, there rounded as the frame is.
 */
const BAND =
  'framed:flex own:framed:w-full own:framed:max-w-none framed:rounded-(--box-radius) framed:animate-none on-rows:rounded-none on-rows:px-6 on-rows:first:rounded-t-[inherit] on-rows:last:rounded-b-[inherit]'

/**
 * The contract's Alert, in its tone's shape (SHAPES), frame and words (FRAMES): the mark
 * (16px), the title, and the description, where there is one, on the line under it in the same
 * ink, as Laper's notices set what they say as one text, however many lines it takes. The way
 * forward is drawn as a hint's (NoticeAction): the last Button filled in the tone, any before
 * it as underlined words in the tone's ink.
 */
export function Alert(props: AlertProps) {
  const { tone = 'info', title, description, role, className = '', children } = props
  const mark = MARKS[tone]
  const { frame, notice, ink, fill, fillInk } = FRAMES[tone]
  const shape = SHAPES[tone === 'danger' ? 'banner' : 'capsule']
  const actions = Children.toArray(children)
  return (
    <div
      role={role}
      className={`${shape.frame} ${frame} ${BAND} ${className}`}
      style={
        {
          '--notice': notice,
          '--notice-ink': ink,
          '--emphasis': fill,
          '--emphasis-ink': fillInk,
        } as React.CSSProperties
      }
    >
      <mark.Icon className={`size-4 ${shape.mark} ${mark.ink}`} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0">
          <p>{title}</p>
          {hasContent(description) && <p>{description}</p>}
        </div>
        {actions.length > 0 && (
          <div className={`${shape.actions} flex shrink-0 items-center gap-2`}>
            {actions.map((action, index) => (
              <NoticeAction
                key={isValidElement(action) ? action.key : String(action)}
                value={index === actions.length - 1 ? 'fill' : 'link'}
              >
                {action}
              </NoticeAction>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

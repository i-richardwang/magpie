import type { AlertProps } from '../contract/alert'
import { ToneDot } from './status'

/**
 * The contract's Alert, drawn in Laper's manner: a tray pressed into the page, as a Section's
 * is, with the tone's dot by the title, the line under it in grey and the way forward at its
 * end (under the words where the line is too narrow). The title is ink, and red (ink-danger)
 * only for what is wrong, as Laper keeps red text for that.
 */
export function Alert(props: AlertProps) {
  const { tone = 'info', title, description, role, className = '', children } = props
  return (
    <div
      role={role}
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-tray px-4 py-3 text-caption shadow-inset ${className}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        {/* As tall as the title's line, so the dot stands by its first line however it wraps. */}
        <span className="flex h-[1lh] shrink-0 items-center">
          <ToneDot tone={tone} />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className={`font-medium ${tone === 'danger' ? 'text-ink-danger' : ''}`}>{title}</div>
          {description && <div className="text-ink-2">{description}</div>}
        </div>
      </div>
      {children && <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>}
    </div>
  )
}

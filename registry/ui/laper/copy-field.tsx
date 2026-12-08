import { Button as BaseButton } from '@base-ui/react/button'
import { useId } from 'react'

import { useCopy } from '../contract/copy'
import type { CopyFieldProps } from '../contract/copy-field'
import { CopyIcon } from './icons'
import { Truncate, TruncateTrigger } from './truncate'

/**
 * How a value is shown in the pill. A link is shown as Laper shows its referral link: without
 * its scheme or a closing slash, the way to it in the secondary ink and what tells it apart
 * (what follows its last `/` or `=`) in the ink. Anything else is shown whole, in the ink.
 */
function shownValue(value: string): { lead: string; mark: string } {
  if (!/^https?:\/\//.test(value)) return { lead: '', mark: value }
  const shown = value.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const cut = Math.max(shown.lastIndexOf('/'), shown.lastIndexOf('=')) + 1
  return { lead: shown.slice(0, cut), mark: shown.slice(cut) }
}

/**
 * A value to take elsewhere rather than type, such as a link to share, set as Laper's referral
 * pill is: one line in a pill as wide as what it holds, up to 448px, cut short where it does
 * not fit and shown whole on demand (Truncate), the whole of it the button that copies it. The
 * copy mark at its end is the pill's ink at 70%, full while the copy is fresh (two seconds), as
 * Laper's renders it, and a toast says it is done. The pill is named for the copy ("Copy
 * Install command") and described by the whole value, so a screen reader hears both.
 */
export function CopyField({ label, value, className = '' }: CopyFieldProps) {
  const { copied, name, control } = useCopy(value, label)
  const valueId = useId()
  const { lead, mark } = shownValue(value)
  // Where the pill shows the value whole, it is what describes the button; else the value is said in full out of sight.
  const whole = lead + mark === value
  return (
    <TruncateTrigger wraps>
      <BaseButton
        {...control}
        aria-label={name}
        aria-describedby={valueId}
        className={`flex own:w-fit own:max-w-[min(var(--container-md),100%)] own:min-w-0 items-center gap-2.5 rounded-full border border-line bg-page px-3 py-1.5 shadow-sm transition-colors duration-(--duration-fast) ease-standard hover:bg-hover/50 ${className}`}
      >
        <span id={whole ? valueId : undefined} className="min-w-0 flex-1 text-left text-caption font-medium">
          <Truncate>
            {lead && <span className="text-ink-2">{lead}</span>}
            <span className="text-ink">{mark}</span>
          </Truncate>
        </span>
        {!whole && (
          <span id={valueId} className="sr-only">
            {value}
          </span>
        )}
        <CopyIcon className={`size-3.5 shrink-0 ${copied ? '' : 'opacity-70'}`} />
      </BaseButton>
    </TruncateTrigger>
  )
}

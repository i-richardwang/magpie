import { Button as BaseButton } from '@base-ui/react/button'

import { useCopy } from '../contract/copy'
import type { CopyFieldProps } from '../contract/copy-field'
import { useLabels } from '../contract/labels'
import { Field } from './field'
import { CopyIcon } from './icons'

/**
 * A value to take elsewhere rather than type, such as a command to run on another computer,
 * set as Laper's share pill is: one line in a pill as wide as what it holds, up to 448px, cut
 * short where it does not fit, the whole of it the button that copies it. The copy mark at
 * its end takes the brand while the copy is fresh (two seconds, as Laper's share pill holds
 * it) and a toast says it is done.
 */
export function CopyField({ label, value, className }: CopyFieldProps) {
  const labels = useLabels()
  const { copied, copy } = useCopy(value, label)
  return (
    <Field label={label} className={className}>
      <BaseButton
        aria-label={labels.copy(label)}
        title={value}
        data-copied={copied || undefined}
        onClick={() => void copy()}
        className="flex w-fit max-w-[min(var(--container-md),100%)] min-w-0 items-center gap-2.5 rounded-full border border-line bg-page px-3 py-1.5 shadow-sm transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft"
      >
        <span className="min-w-0 flex-1 truncate text-left text-caption font-medium">{value}</span>
        <CopyIcon
          className={`size-3.5 shrink-0 transition-colors duration-(--duration-fast) ease-standard ${copied ? 'text-brand' : 'text-ink-2 opacity-70'}`}
        />
      </BaseButton>
    </Field>
  )
}

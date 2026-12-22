import { clsx } from 'clsx'
import { Copy } from 'lucide-react'
import { useId } from 'react'

import { useCopy } from '../contract/copy'
import type { CopyFieldProps } from '../contract/copy-field'
import { TruncateRoot } from '../contract/truncate'
import { Button } from './button'
import { TOOLTIP_DELAYS, TooltipCard } from './tooltip'
import { Truncate } from './truncate'

// A value to take elsewhere rather than type, drawn by styles/cromma/components/copy-field.css: a
// pill Button as wide as the value, up to 448px and never wider than the place a page gives it,
// the whole of it the button that copies, a copy mark at its end.

/**
 * How a value is shown on the key. A link is shown without its scheme or a closing slash, the way
 * to it a step under the ink and what tells it apart (what follows its last `/` or `=`) in the
 * ink. Anything else is shown whole, in the ink.
 */
function shownValue(value: string): { lead: string; mark: string } {
  if (!/^https?:\/\//.test(value)) return { lead: '', mark: value }
  const shown = value.replace(/^https?:\/\//, '').replace(/\/$/, '')
  const cut = Math.max(shown.lastIndexOf('/'), shown.lastIndexOf('=')) + 1
  return { lead: shown.slice(0, cut), mark: shown.slice(cut) }
}

/**
 * The value is cut short where it does not fit and shown whole on demand, in a tooltip. A link
 * gives way first in the way to it, cut at its end, so what tells it apart stays in view. A toast says
 * that it was copied. The button is named for the copy ("Copy Install command") and described by the whole
 * value, so a screen reader hears both.
 */
export function CopyField({ label, value, className }: CopyFieldProps) {
  const { name, control } = useCopy(value, label)
  const valueId = useId()
  const { lead, mark } = shownValue(value)
  // Where the key shows the value whole, it is what describes the button; else the value is said in full out of sight.
  const whole = lead + mark === value
  return (
    <span className={clsx('cromma-copy-field', className)}>
      <TruncateRoot
        {...TOOLTIP_DELAYS}
        wraps
        card={(_cut, anchor) => (
          <TooltipCard anchor={anchor}>
            {lead}
            {mark}
          </TooltipCard>
        )}
      >
        <Button
          {...control}
          variant="secondary"
          size="pill"
          icon={<Copy strokeWidth={1.75} />}
          iconPosition="end"
          aria-label={name}
          aria-describedby={valueId}
          className="cromma-copy-field-key"
        >
          <span id={whole ? valueId : undefined} className="cromma-copy-field-value">
            {lead ? (
              <>
                <span className="cromma-copy-field-lead">
                  <Truncate>{lead}</Truncate>
                </span>
                <span className="cromma-copy-field-mark">
                  <Truncate>{mark}</Truncate>
                </span>
              </>
            ) : (
              <Truncate>{mark}</Truncate>
            )}
          </span>
          {!whole && (
            <span id={valueId} className="sr-only">
              {value}
            </span>
          )}
        </Button>
      </TruncateRoot>
    </span>
  )
}

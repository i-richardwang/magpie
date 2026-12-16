import { clsx } from 'clsx'
import { Copy } from 'lucide-react'
import { useId } from 'react'

import { useCopy } from '../contract/copy'
import type { CopyFieldProps } from '../contract/copy-field'
import { TruncateRoot } from '../contract/truncate'
import { Button } from './button'
import { TOOLTIP_DELAYS, TooltipCard } from './tooltip'
import { Truncate } from './truncate'

// A value to take elsewhere rather than type, set as Laper's referral link is, drawn by
// styles/laper2/components/copy-field.css: a small plaque Button 32px tall, as wide as the value
// up to 448px and never wider than the place a page gives it, the whole of it the button that
// copies, a copy mark in the ink at its end.

/**
 * How a value is shown on the plaque. A link is shown as Laper shows its referral link: without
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
 * The value is cut short where it does not fit and shown whole on demand, in laper2's tooltip.
 * A link gives way in the way to it, cut at its end, so what tells it apart stays in view. The
 * copy mark is in the ink and stays so after a copy, as Laper's is on screen; a toast says it is
 * done. The button is named for the copy ("Copy Install command") and described by the whole
 * value, so a screen reader hears both.
 */
export function CopyField({ label, value, className }: CopyFieldProps) {
  const { name, control } = useCopy(value, label)
  const valueId = useId()
  const { lead, mark } = shownValue(value)
  // Where the plaque shows the value whole, it is what describes the button; else the value is said in full out of sight.
  const whole = lead + mark === value
  return (
    <span className={clsx('laper2-copy-field', className)}>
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
          size="sm"
          icon={<Copy />}
          iconPosition="end"
          aria-label={name}
          aria-describedby={valueId}
          className="laper2-copy-field-plaque"
        >
          <span id={whole ? valueId : undefined} className="laper2-copy-field-value">
            {lead ? (
              <>
                <span className="laper2-copy-field-lead">
                  <Truncate>{lead}</Truncate>
                </span>
                <span className="laper2-copy-field-mark">{mark}</span>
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

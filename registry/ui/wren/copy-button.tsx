import { clsx } from 'clsx'
import { Check, Copy } from 'lucide-react'

import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { Tooltip } from './tooltip'

// A button that copies, drawn as wren's bare icon square (a ghost Button at its small size,
// `wren-button-glyph`) and by styles/wren/components/copy-button.css: a borderless square of
// 24px with a 14px icon, giving under a press as every Button does, its name in a tooltip
// above it.

/** While the copy is fresh its icon is a tick on a lit ground; the toast is what says so. */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, className, ...rest } = props
  const labels = useLabels()
  const { copied, copy } = useCopy(value, label)
  const name = labels.copy(label)
  return (
    <Tooltip content={name}>
      <Button
        {...rest}
        variant="ghost"
        size="sm"
        aria-label={name}
        data-copied={copied || undefined}
        icon={copied ? <Check /> : <Copy />}
        onClick={(event) => {
          onClick?.(event)
          void copy()
        }}
        className={clsx('wren-button-glyph wren-copy-button', className)}
      />
    </Tooltip>
  )
}

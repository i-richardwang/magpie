import { Check, Copy } from 'lucide-react'

import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { IconButton } from './icon-button'

// A button that copies, as a reply's copy button in Laper's chat: a small IconButton, a 14px
// copy mark in the ink, which turns into a tick in the data green while the copy is fresh, one
// shrinking away before the other grows in (styles/laper2/components/copy-button.css).

/**
 * Named by what it copies ("Copy API key"), which shows in its tooltip; the toast says it was
 * copied, and the tick is seen, not said.
 */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, ...rest } = props
  const { name, control } = useCopy(value, label, onClick)
  return (
    <IconButton
      {...rest}
      {...control}
      size="sm"
      label={name}
      icon={
        <span className="laper2-copy-button-marks">
          <Copy className="laper2-copy-button-copy" />
          <Check className="laper2-copy-button-done" />
        </span>
      }
    />
  )
}

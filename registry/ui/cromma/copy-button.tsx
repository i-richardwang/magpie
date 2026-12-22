import { Copy } from 'lucide-react'

import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { TickGlyph } from './glyphs'
import { IconButton } from './icon-button'

// A button that copies: a small IconButton whose copy mark gives way to a tick while the copy is
// fresh (styles/cromma/components/copy-button.css).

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
        <span className="cromma-copy-button-marks">
          <span className="cromma-copy-button-copy">
            <Copy strokeWidth={1.75} />
          </span>
          <span className="cromma-copy-button-done">
            <TickGlyph />
          </span>
        </span>
      }
    />
  )
}

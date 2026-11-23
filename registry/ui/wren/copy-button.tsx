import { clsx } from 'clsx'
import { Check, Copy } from 'lucide-react'

import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { IconButton } from './icon-button'

// A button that copies, drawn as a small IconButton and by styles/wren/components/copy-button.css:
// a borderless square of 24px with a 14px icon, giving under a press as every Button does, its
// name in a tooltip above it.

/** While the copy is fresh its icon is a tick on a lit ground; the toast is what says so. */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, className, ...rest } = props
  const { copied, name, control } = useCopy(value, label, onClick)
  return (
    <IconButton
      {...rest}
      {...control}
      size="sm"
      label={name}
      icon={copied ? <Check /> : <Copy />}
      className={clsx('wren-copy-button', className)}
    />
  )
}

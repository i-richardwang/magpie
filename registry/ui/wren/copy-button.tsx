import { Check, Copy } from 'lucide-react'

import { useCopy } from '../contract/copy'
import type { CopyButtonProps as ContractProps } from '../contract/copy-button'
import { IconButton } from './icon-button'

// A button that copies, drawn as a small IconButton (styles/wren/components/icon-button.css): a
// borderless square of 24px with a 14px icon, its name in a tooltip above it.

/** The contract's CopyButton, with what only wren's takes. */
export type CopyButtonProps = ContractProps & {
  /** On a blur of what is under it, for one laid over what it copies (a code block's lines). */
  glass?: boolean | undefined
}

/**
 * While the copy is fresh its icon is a tick and it is lit, as a toggle that is on is drawn,
 * though it is no toggle; the toast is what says so.
 */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, ...rest } = props
  const { copied, name, control } = useCopy(value, label, onClick)
  return <IconButton {...rest} {...control} size="sm" label={name} lit={copied} icon={copied ? <Check /> : <Copy />} />
}

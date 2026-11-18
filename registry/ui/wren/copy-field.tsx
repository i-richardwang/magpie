import { clsx } from 'clsx'
import { useId } from 'react'

import type { CopyFieldProps as ContractProps } from '../contract/copy-field'
import { CopyButton } from './copy-button'

// A value to copy, drawn by styles/wren/components/copy-field.css: one 38px row on a faint
// fill with no edge, the value in the code face on one line that scrolls sideways when it
// must, after a prompt where one is given, and the button that copies it at the row's end,
// described by the value so a screen reader hears what it copies.

/** The contract's CopyField, with what only wren's takes. */
export type CopyFieldProps = ContractProps & {
  /** What is set before the value and not copied with it: the prompt of a command to run ("$"). */
  prefix?: string | undefined
}

export function CopyField(props: CopyFieldProps) {
  const { label, value, prefix, className } = props
  const valueId = useId()
  return (
    <div className={clsx('wren-copy-field', className)}>
      <code className="wren-copy-field-value">
        {prefix && <span aria-hidden="true">{`${prefix} `}</span>}
        <span id={valueId}>{value}</span>
      </code>
      <CopyButton value={value} label={label} aria-describedby={valueId} />
    </div>
  )
}

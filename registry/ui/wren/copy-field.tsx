import { clsx } from 'clsx'

import type { CopyFieldProps } from '../contract/copy-field'
import { CopyButton } from './copy-button'

// A value to copy, drawn by styles/wren/components/copy-field.css: its label as a field's is
// set, then the value in small monospaced type on a faint fill, on one line that scrolls
// sideways when it must, with the button that copies it at the row's end.

export function CopyField(props: CopyFieldProps) {
  const { label, value, className } = props
  return (
    <div className={clsx('wren-copy-field', className)}>
      <div className="wren-copy-field-label">{label}</div>
      <div className="wren-copy-field-box">
        <code className="wren-copy-field-value">{value}</code>
        <CopyButton value={value} label={label} />
      </div>
    </div>
  )
}

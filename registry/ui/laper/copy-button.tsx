import { Button as BaseButton } from '@base-ui/react/button'

import { useCopy } from '../contract/copy'
import type { CopyButtonProps } from '../contract/copy-button'
import { useLabels } from '../contract/labels'
import { CopyIcon } from './icons'
import { Tooltip } from './tooltip'

/**
 * A button that copies, in the language of a search's clear button: 28px on 8px corners, a
 * 14px copy mark in grey, ink on the hover grey under the pointer, its name in a tip. The mark
 * takes the brand while the copy is fresh, as a CopyField's does, and a toast says it is done.
 */
export function CopyButton(props: CopyButtonProps) {
  const { value, label, onClick, className = '', ...rest } = props
  const labels = useLabels()
  const { copied, copy } = useCopy(value, label)
  const name = labels.copy(label)
  return (
    <Tooltip content={name}>
      <BaseButton
        type="button"
        {...rest}
        aria-label={name}
        data-copied={copied || undefined}
        onClick={(event) => {
          onClick?.(event)
          void copy()
        }}
        className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-2 transition-colors duration-(--duration-fast) ease-standard not-data-disabled:hover:bg-hover-soft not-data-disabled:hover:text-ink data-disabled:cursor-not-allowed data-disabled:opacity-60 ${className}`}
      >
        <CopyIcon
          className={`size-3.5 transition-colors duration-(--duration-fast) ease-standard ${copied ? 'text-brand' : ''}`}
        />
      </BaseButton>
    </Tooltip>
  )
}

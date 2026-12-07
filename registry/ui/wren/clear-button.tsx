import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { X } from 'lucide-react'

import { useClearButtonProps } from '../contract/clearable'

// The button that empties a field, drawn by styles/wren/parts/clear-button.css: a Select's and a
// Combobox's before the chevron, a DatePicker's over its calendar, a SearchInput's at its end.

export interface ClearButtonProps {
  /** What a press does, where what it is drawn on does not empty its field itself. */
  onClear?: (() => void) | undefined
  /** A 16px disc in the faintest ink with the cross cut out of it, rather than the cross alone. */
  disc?: boolean | undefined
  /**
   * What it is drawn on, where the field's own part is the button that empties it (a
   * Combobox's Clear); a `<button>` unless given.
   */
  render?: useRender.RenderProp | undefined
  className?: string | undefined
}

/** The cross that empties a field, for a pointer, as the contract's clear button is. */
export function ClearButton(props: ClearButtonProps) {
  const { onClear, disc = false, render, className } = props
  const clearButton = useClearButtonProps()
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(clearButton, {
      type: 'button',
      onClick: onClear,
      className: clsx('wren-clear-button', disc && 'wren-clear-button-disc', className),
      children: <X aria-hidden="true" size={disc ? 10 : 14} />,
    }),
  })
}

/**
 * The room a disc clear button takes, held where there is nothing to clear, so what stands
 * beside it stays put as the button comes: unseen, and no button at all.
 */
export function ClearButtonRoom(props: Pick<ClearButtonProps, 'className'>) {
  return (
    <span
      aria-hidden="true"
      className={clsx('wren-clear-button wren-clear-button-disc wren-clear-button-room', props.className)}
    />
  )
}

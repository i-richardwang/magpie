import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { X } from 'lucide-react'

import { useClearButtonProps } from '../contract/clearable'

// The button that empties a field, drawn by styles/laper2/parts/clear-button.css as the cross at
// the end of Laper's asset search: a Select's and a Combobox's before the chevron, a
// SearchInput's at its end. Where it stands is its wearer's to say.

export interface ClearButtonProps {
  /** What a press does, where what it is drawn on does not empty its field itself. */
  onClear?: (() => void) | undefined
  /**
   * What it is drawn on, where the field's own part is the button that empties it (a Combobox's
   * Clear); a `<button>` unless given.
   */
  render?: useRender.RenderProp | undefined
  className?: string | undefined
}

/** The cross that empties a field, for a pointer, as the contract's clear button is. */
export function ClearButton(props: ClearButtonProps) {
  const { onClear, render, className } = props
  const clearButton = useClearButtonProps()
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(clearButton, {
      type: 'button',
      onClick: onClear,
      className: clsx('laper2-clear-button', className),
      children: <X aria-hidden="true" />,
    }),
  })
}

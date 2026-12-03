import { useEffect, useRef, useState } from 'react'

import { useLabels } from './labels'
import { useToast } from './toast'

// What copying a value is, in every style: the value is written to the clipboard, and a toast
// says how it went, through the style's UiProvider (toast.tsx). A copy done is told politely,
// with what was copied under it; one that failed is told at once, as an alert, since the
// reader would otherwise paste something else. The toast, not a change to the control alone,
// is what a screen reader hears: an icon that turns into a tick is seen and not said. While
// the copy is fresh, for `COPIED_MS`, `copied` is true and the control carries `data-copied`;
// a style draws it where its look has a mark for it.

/** How long a copy stays fresh. */
export const COPIED_MS = 2000

/**
 * What a style's control that copies `value` is made of: `copied`, while the copy is fresh;
 * `name`, the control's name ("Copy Install command"); and `control`, for the element pressed,
 * which carries `data-copied` while the copy is fresh and, once its caller's own `onClick` has
 * run, copies. The toast that says how it went names the value by `label` ("Copied", then
 * "Install command"). It needs the style's UiProvider around it, as `useToast` does. A press
 * while the copy is fresh copies again, and `copied` holds for its whole time from whichever
 * copy the clipboard answered last.
 */
export function useCopy<Event extends React.MouseEvent = React.MouseEvent>(
  value: string,
  label: string,
  onClick?: ((event: Event) => void) | undefined,
) {
  const labels = useLabels()
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    clearTimeout(timer.current)
    try {
      // A page served without a secure origin has no clipboard: that is a failure like any other.
      await navigator.clipboard.writeText(value)
    } catch {
      setCopied(false)
      toast({ tone: 'danger', title: labels.copyFailed, description: label })
      return
    }
    setCopied(true)
    // The mark's time runs from the copy that answered last, whatever an earlier one set going.
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    toast({ title: labels.copied, description: label })
  }

  return {
    copied,
    name: labels.copy(label),
    control: {
      'data-copied': copied || undefined,
      onClick: (event: Event) => {
        onClick?.(event)
        void copy()
      },
    },
  }
}

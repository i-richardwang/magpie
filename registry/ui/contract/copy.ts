import { useEffect, useRef, useState } from 'react'

import { useLabels } from './labels'
import { useToast } from './toast'

// What copying a value is, in every style: the value is written to the clipboard, and a toast
// says how it went, through the style's UiProvider (toast.ts). A copy done is told politely,
// with what was copied under it; one that failed is told at once, as an alert, since the
// reader would otherwise paste something else. The toast, not a change to the control alone,
// is what a screen reader hears: an icon that turns into a tick is seen and not said. While
// the copy is fresh the control shows it, for `COPIED_MS`, which a style draws from `copied`
// and marks on the control as `data-copied`.

/** How long a control shows that it has just copied. */
export const COPIED_MS = 2000

/**
 * Copies `value`, named by `label` in the toast that says how it went ("Copied", then "Install
 * command"). It needs the style's UiProvider around it, as `useToast` does. A press while the
 * copy is fresh copies again and holds `copied` for its whole time from then.
 */
export function useCopy(value: string, label: string) {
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
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
    toast({ title: labels.copied, description: label })
  }

  return { copied, copy }
}

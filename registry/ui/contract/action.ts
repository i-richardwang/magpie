import { useState } from 'react'

import { useExplain } from './explain'
import { useToast } from './toast'

// A press outside any form, whatever style draws it, as a page's refresh or a list's inline
// choice: what is under way, as whatever the caller shows it by (a name, or the choice being
// saved), and on failure a toast in the style's stack saying what failed and, when the app can
// explain it, why, while the page keeps what it showed. A form says its failure in place
// instead, through useDraft.

/**
 * `pending` names the most recently started action still running, or `null` when all have settled.
 * `run(what, action, failed)` marks
 * `what` under way while `action` runs, and raises `failed` as a toast if it fails.
 */
export function useAction<P>() {
  const [running, setRunning] = useState<{ what: P }[]>([])
  const toast = useToast()
  const explain = useExplain()
  const run = async (what: P, action: () => Promise<unknown>, failed: string) => {
    const entry = { what }
    setRunning((actions) => [...actions, entry])
    try {
      await action()
    } catch (cause) {
      toast({ tone: 'danger', title: failed, description: explain(cause) })
    } finally {
      setRunning((actions) => actions.filter((action) => action !== entry))
    }
  }
  return { pending: running.at(-1)?.what ?? null, run }
}

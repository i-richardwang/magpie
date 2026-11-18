import { useState } from 'react'

import { useExplain } from '../contract/explain'
import { useLabels } from '../contract/labels'
import { useToast } from '../contract/toast'
import { Button } from './button'

// How a form saves: docs/laper.md → Saving. Typed values are a draft (useDraft) until
// the one Save, in the form's footer (a dialog's DialogFormFooter or a PageForm's own), which is
// pressable only once the draft has changed and every required field is filled; a toast
// confirms the save.

/** Why a form's last action failed, set beside its Save. */
function FormError({ children }: { children: React.ReactNode }) {
  return (
    <span role="alert" className="text-caption text-ink-danger">
      {children}
    </span>
  )
}

/**
 * What a form that saves through actions keeps: which action is under way, by name, and
 * what the last one said went wrong. `run` clears the error, marks the action and waits
 * on it. On failure it reports the app's words for it, or `fallback` when it has none, and lets
 * go. On success it calls `leave` when given and stays pending, so a dialog on its way
 * out cannot be pressed; otherwise it lets go for the next action.
 */
function usePending<K extends string>() {
  const [pending, setPending] = useState<K | null>(null)
  const [error, setError] = useState<string | null>(null)
  const explain = useExplain()
  const run = async (kind: K, action: () => Promise<unknown>, fallback: string, leave?: () => void) => {
    setError(null)
    setPending(kind)
    try {
      await action()
    } catch (cause) {
      setError(explain(cause) ?? fallback)
      setPending(null)
      return
    }
    if (leave) leave()
    else setPending(null)
  }
  return { pending, error, run, clearError: () => setError(null) }
}

/** Two drafts of plain data are the same when they write out the same. */
const sameDraft = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)

/**
 * A form's typed values as a draft, and the one save of them, as docs/laper.md →
 * Saving has it. `ready` says Save may be pressed: the draft differs from what was last
 * saved (or the form `creates` something, which is new as it opens) and `filled` finds
 * every required field filled. `save` runs the action on the draft; on success a toast says
 * `done`, the draft becomes what is saved, so the footer's Save goes back to disabled, and
 * `leave` (a dialog closing) follows; on failure the error is kept for beside the button.
 * Other actions of the form (a delete) go through `run`, which shares the pending state.
 */
export function useDraft<D, K extends string = never>(
  initial: D,
  options: { filled?: ((draft: D) => boolean) | undefined; creates?: boolean | undefined } = {},
) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraftState] = useState(initial)
  const { pending, error, run, clearError } = usePending<'save' | K>()
  const toast = useToast()
  const changed = options.creates === true || !sameDraft(draft, saved)
  const filled = options.filled ? options.filled(draft) : true

  /** Sets the draft, or, given a function, changes it; an error from the last save is cleared. */
  const set = (next: D | ((draft: D) => D)) => {
    clearError()
    setDraftState(next)
  }
  /** Changes some of a record draft's values. */
  const patch = (values: Partial<D>) => set((current) => ({ ...current, ...values }))

  const save = (
    action: (draft: D) => Promise<unknown>,
    says: { done: string; failed: string; leave?: (() => void) | undefined },
  ) => {
    const snapshot = draft
    return run(
      'save',
      async () => {
        await action(snapshot)
        setSaved(snapshot)
        toast({ title: says.done })
      },
      says.failed,
      says.leave,
    )
  }

  return {
    draft,
    set,
    patch,
    ready: changed && filled && pending === null,
    pending,
    saving: pending === 'save',
    error,
    save,
    run,
  }
}

/** What a form's footer reads of its useDraft. */
interface DraftState {
  ready: boolean
  saving: boolean
  error: string | null
}

/**
 * A form's footer, as Laper's settings footer is: under a hairline, its one Save on the left,
 * primary and medium, submitting the form, and why it failed beside it. Save is disabled
 * until the draft is ready, and shows a spinner, keeping its width, while it saves.
 */
function Footer({ form, label, className }: { form: DraftState; label: React.ReactNode; className: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 border-t border-line px-6 py-4 ${className}`}>
      <Button type="submit" variant="primary" size="md" loading={form.saving} disabled={!form.saving && !form.ready}>
        {label}
      </Button>
      {form.error && <FormError>{form.error}</FormError>}
    </div>
  )
}

/** The foot of a form in a dialog (DialogForm), kept in view under its body, as Laper's settings Profile tab. `children` is Save's label, where it is not Save. */
export function DialogFormFooter({ form, children }: { form: DraftState; children?: React.ReactNode | undefined }) {
  const labels = useLabels()
  return <Footer form={form} label={children ?? labels.save} className="shrink-0" />
}

/**
 * A form on a page, as Laper's settings panel holds one, closed by its one Save: it takes what
 * is left of the page below what comes before it, so its footer rests at the foot of the panel
 * when the form is short, and is pinned there while a long one scrolls under it.
 */
export function PageForm(props: {
  form: DraftState
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  children: React.ReactNode
}) {
  const labels = useLabels()
  return (
    <form noValidate onSubmit={props.onSubmit} className={PAGE_FORM}>
      {props.children}
      <Footer form={props.form} label={labels.save} className={PAGE_FOOTER} />
    </form>
  )
}

/** A footer at rest: nothing to save, nothing under way. */
const AT_REST: DraftState = { ready: false, saving: false, error: null }

/**
 * A PageForm while its values are first read, hidden from assistive technology: its footer in
 * place with Save disabled, so the page does not shift as the values come.
 */
export function PageFormSkeleton({ children }: { children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <div aria-hidden="true" className={PAGE_FORM}>
      {children}
      <Footer form={AT_REST} label={labels.save} className={PAGE_FOOTER} />
    </div>
  )
}

/** A page form's column: its sections a page's gap apart, filling the rest of the page. */
const PAGE_FORM = 'flex flex-1 flex-col gap-4'

/**
 * Where a page form's footer sits: at the foot of the form, so of the panel, and pinned at the
 * bottom of the view while the form scrolls, reaching the page's edges and foot through the
 * page's padding (page-body's --gutter and --page-foot).
 */
const PAGE_FOOTER = 'sticky bottom-0 z-(--layer-sticky) mt-auto -mx-(--gutter) -mb-(--page-foot) bg-page'

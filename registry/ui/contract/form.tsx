import { Form } from '@base-ui/react/form'
import { dequal } from 'dequal'
import { use, useLayoutEffect, useRef, useState } from 'react'

import { DialogDrafts } from './dialog'
import { useExplain } from './explain'
import { useToast } from './toast'

// How a form saves, in every style. What is typed into it is a draft (useDraft) until its one
// Save, in the form's footer: a PageForm's own on a page, a DialogFormFooter in a dialog. Save
// can be pressed once the draft differs from what was last saved and every required field is
// filled; while it saves it shows the work under way, a toast confirms the save, and a failure
// is said beside it. A dialog holding a DialogForm refuses a press outside, so its drafts are
// not lost to a stray press. How the footer is drawn and where it stands are the style's.

/** What a form's footer reads of its draft (useDraft gives it whole). */
export interface DraftState {
  /** Save may be pressed: the draft has changed (or the form creates something), every required field is filled, and nothing is under way. */
  ready: boolean
  /** The draft differs from what was last saved. */
  changed: boolean
  /** The save is under way. */
  saving: boolean
  /** Why the last action failed, in the app's words, or `null`. */
  error: string | null
  /** Puts the draft back to what was last saved. */
  reset: () => void
}

/**
 * A form on a page, closed by its footer's one Save (`Labels.save`), which submits it: Base
 * UI's form, which checks every field as it is submitted and, where one is wrong, focuses it
 * and calls nothing.
 */
export interface PageFormProps {
  /** The draft the form edits: its footer's Save is pressable while it is `ready`, and shows `saving`, and `error` beside it. */
  form: DraftState
  /** Called as it is submitted, its fields all found right: the time to `save` the draft. */
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  /** Its Sections. */
  children: React.ReactNode
}

/** A PageForm while its values are first read, hidden from assistive technology: its Sections held, and no footer. */
export interface PageFormSkeletonProps {
  children: React.ReactNode
}

/**
 * A dialog's form: its DialogBody and its DialogFormFooter, submitted as a PageForm is. While
 * it is in a dialog, the dialog refuses a press outside, as under `disablePointerDismissal`.
 */
export interface DialogFormProps {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  children: React.ReactNode
}

/** A DialogForm's foot, under its body: the one Save, which submits it. */
export interface DialogFormFooterProps {
  form: DraftState
  /** Save's words, where it is not Save (`Labels.save`): "Add", "Approve". */
  children?: React.ReactNode | undefined
}

/**
 * What a style's Save button takes besides its look: it submits the form, shows its work while
 * the save is under way (`loading`), and is disabled until the draft is ready.
 */
export const saveButtonProps = (form: DraftState) => ({
  type: 'submit' as const,
  loading: form.saving,
  disabled: !form.saving && !form.ready,
})

/**
 * Why the draft's last action failed (`form.error`), beside a style's Save, read out as it
 * appears; nothing while none has. Where it stands and how it looks are the style's.
 */
export function SaveFailure({ form, className }: { form: DraftState; className: string }) {
  return form.error ? (
    <span role="alert" className={className}>
      {form.error}
    </span>
  ) : null
}

/**
 * A form's typed values as a draft, and the one save of them. `ready` says Save may be
 * pressed: the draft differs from what was last saved (or the form `creates` something, which
 * is new as it opens), `filled` finds every required field filled, and nothing is under way.
 * A successful save records the submitted draft and shows the `done` toast. Later edits stay
 * in the draft. The optional `leave` closes the dialog and keeps its actions disabled while
 * it closes. A failed action reports `error` in the app's words (`explain`) or uses `failed`.
 * Other actions (a delete) go through `run` and share the same pending state. Until the
 * active action finishes, further submissions are ignored and the draft remains editable.
 */
export function useDraft<D, K extends string = never>(
  initial: D,
  options: { filled?: ((draft: D) => boolean) | undefined; creates?: boolean | undefined } = {},
) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const busy = useRef(false)
  const [pending, setPending] = useState<'save' | K | null>(null)
  const [error, setError] = useState<string | null>(null)
  const toast = useToast()
  const explain = useExplain()
  const changed = !dequal(draft, saved)
  const filled = options.filled ? options.filled(draft) : true

  /** Sets the draft, or, given a function, changes it; the last failure is cleared. */
  const set = (next: D | ((draft: D) => D)) => {
    setError(null)
    setDraft(next)
  }
  /** Changes some of a record draft's values. */
  const patch = (values: Partial<D>) => set((current) => ({ ...current, ...values }))

  /**
   * Runs one of the form's actions, `kind` under way while it does. On failure `error` says
   * why and the form lets go; on success `leave` follows where given, the form kept as under
   * way, and otherwise it lets go for the next action.
   */
  const run = async (kind: 'save' | K, action: () => Promise<unknown>, failed: string, leave?: () => void) => {
    if (busy.current) return
    busy.current = true
    setError(null)
    setPending(kind)
    const release = () => {
      busy.current = false
      setPending(null)
    }
    try {
      await action()
    } catch (cause) {
      release()
      setError(explain(cause) ?? failed)
      return
    }
    if (!leave) return release()
    try {
      leave()
    } catch (cause) {
      release()
      throw cause
    }
  }

  const save = (
    action: (draft: D) => Promise<unknown>,
    says: { done: string; failed: string; leave?: (() => void) | undefined },
  ) =>
    run(
      'save',
      async () => {
        await action(draft)
        setSaved(draft)
        toast({ title: says.done })
      },
      says.failed,
      says.leave,
    )

  return {
    draft,
    set,
    patch,
    ready: (changed || options.creates === true) && filled && pending === null,
    changed,
    pending,
    saving: pending === 'save',
    error,
    save,
    run,
    reset: () => set(saved),
  }
}

/**
 * A style's DialogForm is made of this: Base UI's form, telling the dialog round it, for as
 * long as it is there, that it holds drafts.
 */
export function DialogFormRoot(props: DialogFormProps & { className: string }) {
  const { onSubmit, className, children } = props
  const onHeld = use(DialogDrafts)
  useLayoutEffect(() => {
    onHeld?.(true)
    return () => onHeld?.(false)
  }, [onHeld])
  return (
    <Form onSubmit={onSubmit} className={className}>
      {children}
    </Form>
  )
}

declare module './components' {
  interface Contract {
    DialogForm: DialogFormProps
    DialogFormFooter: DialogFormFooterProps
    PageForm: PageFormProps
    PageFormSkeleton: PageFormSkeletonProps
  }
}

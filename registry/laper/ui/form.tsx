import { Button as BaseButton } from '@base-ui/react/button'
import { Field as BaseField } from '@base-ui/react/field'
import { Fieldset as BaseFieldset } from '@base-ui/react/fieldset'
import { Input } from '@base-ui/react/input'
import { NumberField } from '@base-ui/react/number-field'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { useEffect, useState } from 'react'

import { Button } from './button'
import { CopyIcon } from './icons'
import { useExplain } from './provider'
import { useToast } from './toast'

// What is typed into, switched and copied, how a field is labelled, and how a form saves:
// docs/design-system.md → Saving. Typed values are a draft (useDraft) until the one Save, in
// the form's footer (a dialog's DialogFooter or a PageForm's own), which is pressable only
// once the draft has changed and every required field is filled; a toast confirms the save.

/**
 * What is typed into, and the select and search drawn as one: edged in red once its field
 * finds it wrong, faded while disabled (the field utility).
 */
export const FIELD_INPUT = 'field h-9 w-full rounded-xl px-3 text-body text-ink placeholder:text-ink-2'

/** A line of text, labelled by the SettingRow or Field it is in. */
export function TextInput(props: React.ComponentProps<'input'>) {
  const { className = '', ...rest } = props
  return <Input {...rest} className={`${FIELD_INPUT} ${className}`} />
}

/**
 * A number within a range, whole unless `decimals` allows places after the point, with its
 * unit set inside the field on the right. Arrow keys step it by one, or by its smallest
 * place; a value typed past either end is brought back to it on leaving.
 */
export function NumberInput(props: {
  value: number | null
  onValueChange: (value: number | null) => void
  min?: number
  max?: number
  unit?: string
  required?: boolean
  /** How many places after the point it takes; none unless said. */
  decimals?: number
}) {
  const { value, onValueChange, min, max, unit, required, decimals = 0 } = props
  return (
    <NumberField.Root
      value={value}
      onValueChange={onValueChange}
      min={min}
      max={max}
      required={required}
      step={decimals === 0 ? 1 : 10 ** -decimals}
      format={{ maximumFractionDigits: decimals, useGrouping: false }}
    >
      <NumberField.Group className="relative">
        <NumberField.Input className={`${FIELD_INPUT} tabular-nums ${unit ? 'pr-12' : ''}`} />
        {unit && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-caption text-ink-2">
            {unit}
          </span>
        )}
      </NumberField.Group>
    </NumberField.Root>
  )
}

/**
 * An on/off setting, as Laper's is: a squircle track, grey with a hairline edge, filled
 * brand green when on, its knob as tall as the track sliding across.
 */
export function Switch(props: Omit<BaseSwitch.Root.Props, 'className'>) {
  return (
    <BaseSwitch.Root
      {...props}
      className="squircle relative inline-flex h-4.5 w-9 shrink-0 cursor-pointer bg-selected ring ring-line transition-colors duration-(--duration-fast) ease-out data-checked:bg-brand data-checked:ring-brand-edge data-disabled:cursor-not-allowed data-disabled:opacity-50"
    >
      <BaseSwitch.Thumb className="squircle absolute inset-y-0 left-0 w-4.5 bg-knob shadow-knob transition-[left,background-color] duration-(--duration-fast) ease-out data-checked:left-4.5 data-checked:bg-knob-on" />
    </BaseSwitch.Root>
  )
}

/**
 * The name of a field. It is not a native <label>: a click focuses the control
 * without pressing it, so a select does not open and a switch does not flip.
 */
function FieldLabel(props: { className: string; children: React.ReactNode }) {
  return (
    <BaseField.Label nativeLabel={false} render={<div />} className={props.className}>
      {props.children}
    </BaseField.Label>
  )
}

/** A line of help under a label or a control, set snug as Laper's are (leading-snug). */
const HINT_LINE = 'text-caption leading-snug text-ink-2'
/** What is wrong with a field, in its place. */
const ERROR_LINE = 'text-caption leading-snug text-danger-fg'

/**
 * A labelled control in a form laid out in columns, with an optional line of help
 * under it, or the error in its place. The control is checked as it is left.
 */
export function Field(props: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  const { label, hint, error, children } = props
  return (
    <BaseField.Root invalid={error !== undefined} validationMode="onBlur" className="flex flex-col gap-2">
      <FieldLabel className="text-caption font-medium text-ink">{label}</FieldLabel>
      {children}
      {error !== undefined ? (
        <BaseField.Error match className={ERROR_LINE}>
          {error}
        </BaseField.Error>
      ) : (
        hint && <BaseField.Description className={HINT_LINE}>{hint}</BaseField.Description>
      )}
    </BaseField.Root>
  )
}

/** How long the copy mark keeps the brand after a copy (Laper's share pill: 2000ms). */
const COPIED_MS = 2000

/**
 * A value to take elsewhere rather than type, such as a command to run on another computer,
 * set as Laper's share pill is: one line in a pill as wide as what it holds, up to 448px, cut
 * short where it does not fit, the whole of it the button that copies it. The copy mark at
 * its end takes the brand for two seconds and a toast says it is done.
 */
export function CopyField({ label, value }: { label: string; value: string }) {
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), COPIED_MS)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => {
        setCopied(true)
        toast({ title: '已复制', description: label })
      },
      () => toast({ tone: 'danger', title: '复制失败', description: label }),
    )

  return (
    <Field label={label}>
      <BaseButton
        aria-label={`复制${label}`}
        title={value}
        onClick={() => void copy()}
        className="flex w-fit max-w-[min(var(--container-md),100%)] min-w-0 items-center gap-2.5 rounded-full border border-line bg-page px-3 py-1.5 shadow-sm transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft"
      >
        <span className="min-w-0 flex-1 truncate text-left text-caption font-medium">{value}</span>
        <CopyIcon
          className={`size-3.5 shrink-0 transition-colors duration-(--duration-fast) ease-standard ${copied ? 'text-brand' : 'text-ink-2 opacity-70'}`}
        />
      </BaseButton>
    </Field>
  )
}

/**
 * How wide a control is beside its name, as Laper's pages set them: a text field 256px, a
 * select 240px, a few segments sharing 320px (its theme row). Beside its name (`beside`, once
 * the card is wide enough for the two, @sm) the control starts at that width and gives way to
 * its name on a narrow card; a SettingRow keeps its name at least 112px (ROW_LABEL).
 * An inline row stands side by side at every width, so its control takes up to the width,
 * and on a narrow card what its name leaves (`inline`). SettingRow and a Row with a control
 * share it.
 */
export const CONTROL_WIDTH = {
  input: { beside: '@sm:basis-64', inline: 'flex-1 max-w-64' },
  select: { beside: '@sm:basis-60', inline: 'flex-1 max-w-60' },
  segmented: { beside: '@sm:basis-80', inline: 'flex-1 max-w-80' },
}

export type ControlWidth = keyof typeof CONTROL_WIDTH

/**
 * The name side of a row with a control beside it: it takes what the control leaves, up to
 * Laper's 240px, and never less than 112px, so the control gives way before the name does.
 */
const ROW_LABEL = 'min-w-0 @sm:min-w-28 @sm:flex-1 @sm:max-w-60'

/**
 * One setting in a card, as Laper's settings rows are: what it is on the left, the control on
 * the right, joined as one field, side by side whenever the card has room for both (@sm, a
 * dialog's card included) and stacked only on a phone's. Beside a field the label stands on
 * the field's middle (D1), and a hint under it keeps the row as compact as Laper's: label and
 * hint together sit level with the field. Once a required control has been left empty,
 * `missing` says so under it. An inline row centres the two.
 */
export function SettingRow(props: {
  label: string
  hint?: string
  /** What is said under a required control that has been left empty. */
  missing?: string
  /** The control's width: beside its name a text field's unless said; in an inline row, the control's own unless said. */
  width?: ControlWidth
  /** For a small control, a switch or a few segments, which stays beside its label on a phone too. */
  inline?: boolean
  children: React.ReactNode
}) {
  const { label, hint, missing, inline = false, children } = props
  const layout = inline
    ? 'flex-row items-center justify-between gap-6'
    : 'flex-col gap-3 @sm:flex-row @sm:items-start @sm:justify-between @sm:gap-6 @lg:gap-20'
  // A control of its own size (a switch) never gives way; one with a width gives way to the name beside it.
  const control = inline
    ? props.width
      ? CONTROL_WIDTH[props.width].inline
      : 'shrink-0'
    : CONTROL_WIDTH[props.width ?? 'input'].beside
  return (
    <BaseField.Root validationMode="onBlur" className={`flex px-6 py-6 ${layout}`}>
      {/* Beside a field, at least as tall as it, label and hint centred on it together. */}
      <div
        className={inline ? 'min-w-0 max-w-60' : `${ROW_LABEL} @sm:flex @sm:min-h-9 @sm:flex-col @sm:justify-center`}
      >
        <FieldLabel className="text-caption font-medium">{label}</FieldLabel>
        {hint && <BaseField.Description className={`mt-1 ${HINT_LINE}`}>{hint}</BaseField.Description>}
      </div>
      <div className={`flex min-w-0 flex-col gap-2 ${control}`}>
        {children}
        {missing && (
          <BaseField.Error match="valueMissing" className={ERROR_LINE}>
            {missing}
          </BaseField.Error>
        )}
      </div>
    </BaseField.Root>
  )
}

/**
 * SettingRows that are saved together, a line between each two. Disabling it disables every
 * control inside, Base UI ones included.
 */
export function FieldGroup(props: { disabled?: boolean; children: React.ReactNode }) {
  return (
    <BaseFieldset.Root disabled={props.disabled} className="divide-y divide-line">
      {props.children}
    </BaseFieldset.Root>
  )
}

/** Why a form's last action failed, set beside its Save. */
function FormError({ children }: { children: React.ReactNode }) {
  return (
    <span role="alert" className="text-caption text-danger-fg">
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
 * A form's typed values as a draft, and the one save of them, as docs/design-system.md →
 * Saving has it. `ready` says Save may be pressed: the draft differs from what was last
 * saved (or the form `creates` something, which is new as it opens) and `filled` finds
 * every required field filled. `save` runs the action on the draft; on success a toast says
 * `done`, the draft becomes what is saved, so the footer's Save goes back to disabled, and
 * `leave` (a dialog closing) follows; on failure the error is kept for beside the button.
 * Other actions of the form (a delete) go through `run`, which shares the pending state.
 */
export function useDraft<D, K extends string = never>(
  initial: D,
  options: { filled?: (draft: D) => boolean; creates?: boolean } = {},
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

  const save = (action: (draft: D) => Promise<unknown>, says: { done: string; failed: string; leave?: () => void }) => {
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

/** The foot of a form in a dialog (DialogForm), kept in view under its body, as Laper's settings Profile tab. `children` is Save's label. */
export function DialogFooter({ form, children = '保存' }: { form: DraftState; children?: React.ReactNode }) {
  return <Footer form={form} label={children} className="shrink-0" />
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
  return (
    <form noValidate onSubmit={props.onSubmit} className={PAGE_FORM}>
      {props.children}
      <Footer form={props.form} label="保存" className={PAGE_FOOTER} />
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
  return (
    <div aria-hidden="true" className={PAGE_FORM}>
      {children}
      <Footer form={AT_REST} label="保存" className={PAGE_FOOTER} />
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

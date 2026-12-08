import { Collapsible } from '@base-ui/react/collapsible'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Form as BaseForm } from '@base-ui/react/form'
import { clsx } from 'clsx'
import { ChevronDown, Info } from 'lucide-react'
import { useId, useRef } from 'react'

import { hasContent } from '../contract/content'
import { useHandFocus } from '../contract/focus'
import type { DialogFormFooterProps, DraftState, PageFormProps, PageFormSkeletonProps } from '../contract/form'
import { SaveFailure, saveButtonProps } from '../contract/form'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { OverlayFooter } from './overlay'

// A form and its sections, drawn by styles/wren/components/form.css: fields stacked 32px
// apart, and groups of them under ruled headings, 48px apart, one folded away (fold.css) when
// seldom needed. Then the contract's forms that save a draft: a page's, its Sections stacked as the
// page stacks them over its footer, and a dialog's foot.

/** Base UI's form, less what would redraw it. */
export interface FormProps extends Omit<BaseForm.Props, 'className' | 'style' | 'render'> {
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/**
 * A native form on Base UI's: its fields are Fields with a `name`. An error reaches a field
 * from its own checks, or from the server through `errors`, keyed by the field's name and
 * cleared once its value changes; `onFormSubmit` is handed the values by name.
 */
export function Form(props: FormProps) {
  const { className, ...rest } = props
  return <BaseForm {...rest} className={clsx('wren-form', className)} />
}

export interface FormGroupProps {
  /** What the fields in it are about, as its heading. */
  title: React.ReactNode
  /** An icon before the heading, drawn at the heading's size. */
  icon?: React.ReactNode | undefined
  /** A line under the heading, which describes the fields as a group. */
  description?: React.ReactNode | undefined
  /** A small command at the end of the heading, such as restoring a preset's values. */
  extra?: React.ReactNode | undefined
  /** Folds the group closed under its heading, for settings seldom needed. */
  collapsible?: boolean | undefined
  children: React.ReactNode
}

/**
 * A section of a form: related fields under a ruled heading, which names and describes them
 * as a group, stacked as they are in the form. A collapsible group starts closed, and its
 * heading opens it, but for the command at its end.
 */
export function FormGroup(props: FormGroupProps) {
  const { title, icon, description, extra, collapsible = false, children } = props
  const titleId = useId()
  const descriptionId = useId()

  const naming = {
    'aria-labelledby': titleId,
    'aria-describedby': hasContent(description) ? descriptionId : undefined,
  }
  const heading = (
    <span className="wren-form-group-title">
      {icon && (
        <span aria-hidden="true" className="wren-form-group-icon">
          {icon}
        </span>
      )}
      <span>
        <span id={titleId}>{title}</span>
        {hasContent(description) && (
          <span id={descriptionId} className="wren-form-group-description">
            {description}
          </span>
        )}
      </span>
    </span>
  )
  const command = hasContent(extra) && <span className="wren-form-group-extra">{extra}</span>
  const body = <div className={clsx('wren-form-group-body', collapsible && 'wren-fold-content')}>{children}</div>

  if (!collapsible) {
    return (
      <fieldset {...naming} className="wren-form-group">
        <legend className="wren-form-group-header">
          <span className="wren-form-group-row">
            {heading}
            {command}
          </span>
        </legend>
        {body}
      </fieldset>
    )
  }

  return (
    <Collapsible.Root {...naming} render={<fieldset />} className="wren-form-group">
      <legend className="wren-form-group-header">
        <span className="wren-form-group-row">
          <Collapsible.Trigger {...naming} className="wren-form-group-trigger">
            {heading}
            <span aria-hidden="true" className="wren-form-group-indicator">
              <ChevronDown size={14} />
            </span>
          </Collapsible.Trigger>
          {command}
        </span>
      </legend>
      <Collapsible.Panel className="wren-fold wren-form-group-panel">{body}</Collapsible.Panel>
    </Collapsible.Root>
  )
}

/**
 * A page form's footer, at its end: while the draft differs from what was saved, a note that
 * it is unsaved, then the way back to what was saved; then Save, pressable once the draft is
 * ready, at work while it saves. Why the last save failed stands at the footer's start. The
 * way back goes once the draft is as saved, by its own press or a save; where it held the
 * focus, Save takes it. The note keeps to one line and the buttons together, so where the
 * footer is narrow each goes onto a line of its own rather than coming apart.
 */
function PageFormFooter({ form }: { form: DraftState }) {
  const labels = useLabels()
  const save = useRef<HTMLButtonElement>(null)
  const reset = useHandFocus(save)
  return (
    <div className="wren-form-footer">
      <SaveFailure form={form} className="wren-form-failure" />
      {form.changed && (
        <span className="wren-form-unsaved">
          <Info aria-hidden="true" size={12} className="wren-form-unsaved-icon" />
          {labels.unsavedChanges}
        </span>
      )}
      <span className="wren-form-actions">
        {form.changed && (
          <Button ref={reset} variant="ghost" className="wren-form-reset" disabled={form.saving} onClick={form.reset}>
            {labels.reset}
          </Button>
        )}
        <Button ref={save} {...saveButtonProps(form)} variant="primary">
          {labels.save}
        </Button>
      </span>
    </div>
  )
}

/** The contract's PageForm: its Sections stacked as the page stacks them, then its footer. */
export function PageForm(props: PageFormProps) {
  return (
    <BaseForm onSubmit={props.onSubmit} className="wren-form-page">
      {props.children}
      <PageFormFooter form={props.form} />
    </BaseForm>
  )
}

/** A PageForm while its values are first read: its Sections held, and no footer. */
export function PageFormSkeleton({ children }: PageFormSkeletonProps) {
  return (
    <div aria-hidden="true" className="wren-form-page">
      {children}
    </div>
  )
}

/**
 * A DialogForm's foot, a panel's: Cancel, which closes the dialog and changes nothing, then
 * Save, pressable once the draft is ready, at work while it saves, and both still while it
 * does. Why the last save failed stands at the foot's start.
 */
export function DialogFormFooter({ form, children }: DialogFormFooterProps) {
  const labels = useLabels()
  return (
    <OverlayFooter>
      <SaveFailure form={form} className="wren-form-failure" />
      <BaseDialog.Close disabled={form.saving} render={<Button />}>
        {labels.cancel}
      </BaseDialog.Close>
      <Button {...saveButtonProps(form)} variant="primary">
        {children ?? labels.save}
      </Button>
    </OverlayFooter>
  )
}

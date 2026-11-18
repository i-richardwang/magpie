import { Collapsible } from '@base-ui/react/collapsible'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Form as BaseForm } from '@base-ui/react/form'
import { clsx } from 'clsx'
import { ChevronDown, Info } from 'lucide-react'
import { useId, useState } from 'react'

import type { DialogFormFooterProps, DraftState, PageFormProps, PageFormSkeletonProps } from '../contract/form'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { PanelFooter } from './panel'

// A form and its sections, drawn by styles/wren/components/form.css: fields stacked 32px
// apart, and groups of them under ruled headings, 48px apart, one folded away when seldom
// needed. Then the contract's forms that save a draft: a page's, its Sections stacked as the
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
  const [open, setOpen] = useState(false)

  const naming = {
    'aria-labelledby': titleId,
    'aria-describedby': description != null ? descriptionId : undefined,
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
        {description != null && (
          <span id={descriptionId} className="wren-form-group-description">
            {description}
          </span>
        )}
      </span>
    </span>
  )
  const command = extra != null && <span className="wren-form-group-extra">{extra}</span>
  const body = <div className="wren-form-group-body">{children}</div>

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
    <Collapsible.Root {...naming} open={open} onOpenChange={setOpen} render={<fieldset />} className="wren-form-group">
      <legend className="wren-form-group-header">
        <span className="wren-form-group-row">
          <Collapsible.Trigger {...naming} className="wren-form-group-trigger">
            {heading}
            <ChevronDown aria-hidden="true" size={14} className="wren-form-group-indicator" />
          </Collapsible.Trigger>
          {command}
        </span>
      </legend>
      <Collapsible.Panel className="wren-form-group-panel">
        <div className="wren-form-group-panel-content">{body}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

/** Why the last save failed, at the start of the footer, read out as it appears. */
function SaveFailure({ children }: { children: React.ReactNode }) {
  return (
    <span role="alert" className="wren-form-failure">
      {children}
    </span>
  )
}

/**
 * A page form's footer, at its end: while the draft differs from what was saved, a note that
 * it is unsaved and the way back to what was saved; then Save, pressable once the draft is
 * ready, at work while it saves. Why the last save failed stands at the footer's start.
 */
function PageFormFooter({ form }: { form: DraftState }) {
  const labels = useLabels()
  return (
    <div className="wren-form-footer">
      {form.error && <SaveFailure>{form.error}</SaveFailure>}
      {form.changed && (
        <>
          <Info aria-hidden="true" size={12} className="wren-form-unsaved-icon" />
          <span className="wren-form-unsaved">{labels.unsavedChanges}</span>
          <Button variant="ghost" className="wren-form-reset" disabled={form.saving} onClick={form.reset}>
            {labels.reset}
          </Button>
        </>
      )}
      <Button type="submit" variant="primary" loading={form.saving} disabled={!form.saving && !form.ready}>
        {labels.save}
      </Button>
    </div>
  )
}

/** The contract's PageForm: its Sections stacked as the page stacks them, then its footer. */
export function PageForm(props: PageFormProps) {
  return (
    <BaseForm onSubmit={props.onSubmit} className="wren-page-form">
      {props.children}
      <PageFormFooter form={props.form} />
    </BaseForm>
  )
}

/** A PageForm while its values are first read: its Sections held, and no footer. */
export function PageFormSkeleton({ children }: PageFormSkeletonProps) {
  return (
    <div aria-hidden="true" className="wren-page-form">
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
    <PanelFooter>
      {form.error && <SaveFailure>{form.error}</SaveFailure>}
      <BaseDialog.Close disabled={form.saving} render={<Button />}>
        {labels.cancel}
      </BaseDialog.Close>
      <Button type="submit" variant="primary" loading={form.saving} disabled={!form.saving && !form.ready}>
        {children ?? labels.save}
      </Button>
    </PanelFooter>
  )
}

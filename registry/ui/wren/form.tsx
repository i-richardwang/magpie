import { Collapsible } from '@base-ui/react/collapsible'
import { Form as BaseForm } from '@base-ui/react/form'
import { clsx } from 'clsx'
import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'

// A form and its sections, drawn by styles/wren/components/form.css: fields stacked 32px
// apart, and groups of them under ruled headings, 48px apart, one folded away when seldom
// needed.

/** Base UI's form, less what would redraw it. */
export interface FormProps extends Omit<BaseForm.Props, 'className' | 'style' | 'render'> {
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string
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
  icon?: React.ReactNode
  /** A line under the heading, which describes the fields as a group. */
  description?: React.ReactNode
  /** A small command at the end of the heading, such as restoring a preset's values. */
  extra?: React.ReactNode
  /** Folds the group closed under its heading, for settings seldom needed. */
  collapsible?: boolean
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
      <span className="wren-form-group-text">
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
    <Collapsible.Root
      {...naming}
      open={open}
      onOpenChange={setOpen}
      render={<fieldset />}
      className="wren-form-group wren-form-group-collapsible"
    >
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

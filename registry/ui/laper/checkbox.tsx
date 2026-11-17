import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox'
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group'
import { useId } from 'react'

import type { CheckboxGroupProps, CheckboxProps } from '../contract/checkbox'
import { CheckIcon, Icon } from './icons'

/**
 * A box to tick, drawn in the language of Laper's switch, which Laper's app has no checkbox
 * beside: a bright well with a hairline edge, filled brand green and edged a shade darker when
 * ticked, a tick on it (or a dash while it is mixed) in the ink laid on the brand. With words
 * beside it, a label holds the two, so a press on either ticks the box, and the words name it
 * outright, even inside a field or a group whose own label names the whole.
 */
export function Checkbox(props: CheckboxProps) {
  const { children, ...rest } = props
  const textId = useId()
  const labelled = children !== undefined && children !== null && children !== false
  const box = (
    <BaseCheckbox.Root
      aria-labelledby={labelled ? textId : undefined}
      {...rest}
      className="relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-input text-brand-ink ring ring-line transition-colors duration-(--duration-fast) ease-out data-checked:bg-brand data-checked:ring-brand-edge data-disabled:cursor-not-allowed data-disabled:opacity-50 data-indeterminate:bg-brand data-indeterminate:ring-brand-edge data-invalid:not-data-checked:not-data-indeterminate:ring-danger"
    >
      <BaseCheckbox.Indicator
        className="flex"
        render={(indicator, { indeterminate }) => (
          <span {...indicator}>
            {indeterminate ? (
              <Icon className="size-3.5">
                <path d="M6 12h12" />
              </Icon>
            ) : (
              <CheckIcon className="size-3.5" />
            )}
          </span>
        )}
      />
    </BaseCheckbox.Root>
  )
  if (!labelled) return box
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the box inside is the control, named by the words through aria-labelledby
    <label className="inline-flex cursor-pointer items-center gap-2 text-caption text-ink select-none has-data-disabled:cursor-not-allowed has-data-disabled:text-ink-3">
      {box}
      <span id={textId}>{children}</span>
    </label>
  )
}

/** Holds which boxes inside are ticked; how they are laid out is the caller's. */
export function CheckboxGroup(props: CheckboxGroupProps) {
  return <BaseCheckboxGroup {...props} />
}

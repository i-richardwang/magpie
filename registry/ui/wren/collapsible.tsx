import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible'
import { clsx } from 'clsx'

// A section that opens and closes under the button that names it, drawn by
// styles/wren/components/collapsible.css: the button as wide as its words, a small solid triangle
// after the last of them, on its line, in the grey of an icon that turns to point down while the
// section is open, lit by the faintest fill under the pointer; the section folds (fold.css),
// growing from nothing as it opens, its content coming down into place under the button's words as
// it fades in, and shrinks back as it closes. It is Base UI's Collapsible, so the button says
// whether it is open and which section it opens.

export interface CollapsibleProps
  extends Omit<BaseCollapsible.Root.Props, 'className' | 'style' | 'render' | 'children'> {
  /** What the button that opens and closes it says. */
  summary: React.ReactNode
  /** An icon before the words, on their first line. */
  icon?: React.ReactNode | undefined
  /** What it holds while open; it is not drawn while closed. */
  children: React.ReactNode
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

export function Collapsible(props: CollapsibleProps) {
  const { summary, icon, children, className, ...rest } = props
  return (
    <BaseCollapsible.Root {...rest} className={clsx('wren-collapsible', className)}>
      <BaseCollapsible.Trigger className="wren-collapsible-trigger">
        {icon && (
          <span aria-hidden="true" className="wren-collapsible-icon">
            {icon}
          </span>
        )}
        {summary}
        <span className="wren-collapsible-tail">
          <span className="wren-collapsible-arrow">
            <svg aria-hidden="true" fill="currentColor" viewBox="0 0 16 16">
              <path d="M7.002 10.624a.5.5 0 01-.752-.432V5.808a.5.5 0 01.752-.432l3.758 2.192a.5.5 0 010 .864l-3.758 2.192z" />
            </svg>
          </span>
        </span>
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="wren-fold wren-collapsible-panel">
        <div className="wren-fold-content wren-collapsible-content">{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  )
}

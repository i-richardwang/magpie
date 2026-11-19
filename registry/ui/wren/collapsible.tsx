import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible'
import { clsx } from 'clsx'

// A section that opens and closes under the button that names it, drawn by
// styles/wren/components/collapsible.css: the button a row as wide as its words, a small solid
// triangle after them in the grey of an icon that turns to point down while the section is
// open, lit by the faintest fill under the pointer; the section grows from nothing as it opens,
// its content rising into place as it fades in, and shrinks back as it closes. It is Base UI's
// Collapsible, so the button says whether it is open and which section it opens.

export interface CollapsibleProps
  extends Omit<BaseCollapsible.Root.Props, 'className' | 'style' | 'render' | 'children'> {
  /** What the button that opens and closes it says: words, an icon before them. */
  summary: React.ReactNode
  /** What it holds while open; it is not drawn while closed. */
  children: React.ReactNode
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

export function Collapsible(props: CollapsibleProps) {
  const { summary, children, className, ...rest } = props
  return (
    <BaseCollapsible.Root {...rest} className={clsx('wren-collapsible', className)}>
      <BaseCollapsible.Trigger className="wren-collapsible-trigger">
        {summary}
        <svg aria-hidden="true" className="wren-collapsible-arrow" fill="currentColor" viewBox="0 0 16 16">
          <path d="M7.002 10.624a.5.5 0 01-.752-.432V5.808a.5.5 0 01.752-.432l3.758 2.192a.5.5 0 010 .864l-3.758 2.192z" />
        </svg>
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel className="wren-collapsible-panel">
        <div className="wren-collapsible-content">{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  )
}

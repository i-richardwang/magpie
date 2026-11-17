import type { Style } from '../../testing/styles'

/** The order the workbench lists its groups in. */
export const GROUPS = ['Actions', 'Forms', 'Choices', 'Data', 'Status', 'Overlays'] as const

/**
 * What a file in `demos/` gives: the component's name as the list shows it, the group it is
 * listed under, and, as its default export, the page that shows it, written against the
 * contract alone and given the style that draws it.
 */
export interface Demo {
  title: string
  group: (typeof GROUPS)[number]
  default: React.ComponentType<{ ui: Style }>
}

/**
 * One thing to look at on a component's page: a state, a size, a way it is used. What it
 * shows is laid in a row on the page's surface; with `stack`, one under another in a column
 * a form would have; with `wide`, one under another across the page, as a table needs.
 */
export function Case(props: {
  title: string
  note?: string
  layout?: 'row' | 'stack' | 'wide'
  children: React.ReactNode
}) {
  const { layout = 'row' } = props
  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-2">
      <h2 className="text-caption font-medium text-ink">{props.title}</h2>
      {props.note && <p className="max-w-prose text-caption text-ink-2">{props.note}</p>}
      <div className={`rounded-lg border border-line bg-page p-6 ${LAYOUTS[layout]}`}>{props.children}</div>
    </section>
  )
}

const LAYOUTS = {
  row: 'flex flex-wrap items-center gap-4',
  stack: 'grid max-w-xl grid-cols-[minmax(0,1fr)] gap-4',
  wide: 'grid grid-cols-[minmax(0,1fr)] gap-4',
}

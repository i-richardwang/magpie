import { useEffect, useRef, useState } from 'react'

import type { Style } from '../../registry/ui/contract/components'

/** The order the workbench lists its groups in. */
export const GROUPS = ['Layout', 'Actions', 'Forms', 'Choices', 'Data', 'Status', 'Overlays'] as const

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
 * What a file in `own/<style>/` gives: what the style alone draws, its own components and its
 * own looks or props on the contract's (docs/contract.md, What a style may add). Its page takes
 * them from the style's folder, so it is shown only while that style draws the workbench.
 */
export interface OwnDemo {
  title: string
  default: React.ComponentType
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

/** An icon of the kind an app passes a primitive: a 24px square of 2px lines in the text's colour, `d` its path. */
export function Icon({ d, children, ...props }: React.ComponentProps<'svg'> & { d?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      {d && <path d={d} />}
      {children}
    </svg>
  )
}

/** The icons more than one page passes. */
export const Copy = () => <Icon d="M8 8h12v12H8zM4 16V4h12" />
export const More = () => (
  <Icon>
    <circle cx="5" cy="12" r="1" />
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
  </Icon>
)
export const Pencil = () => <Icon d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />
export const Plus = () => <Icon d="M12 5v14M5 12h14" />
export const Send = () => <Icon d="M4 12l16-8-6 16-3-7-7-1z" />
export const Trash = () => <Icon d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />

/** Stands in for a request to a server. */
export const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The item `index` places in `list`, counting round it again past its end: a column's values over many rows. */
export const cycled = <List extends readonly [unknown, ...unknown[]]>(list: List, index: number): List[number] =>
  list[index % list.length]

/**
 * A search answered after `delay` as a server would, the last term typed winning: `find` gives
 * what a term finds, and an empty term is answered at once, as no request is made for it.
 */
export function useSlowSearch<Found>(find: (term: string) => ReadonlyArray<Found>, delay: number) {
  const [term, setTerm] = useState('')
  const [found, setFound] = useState(() => find(''))
  const [searching, setSearching] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const search = (next: string) => {
    setTerm(next)
    clearTimeout(timer.current)
    if (delay === 0 || next.trim() === '') {
      setFound(find(next))
      setSearching(false)
      return
    }
    setSearching(true)
    timer.current = setTimeout(() => {
      setFound(find(next))
      setSearching(false)
    }, delay)
  }
  return { term, found, searching, search }
}

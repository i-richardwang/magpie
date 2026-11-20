import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { ChevronRight } from 'lucide-react'

import { useLabels } from '../contract/labels'

// The trail of places that leads to the page one is on, drawn by
// styles/wren/components/breadcrumb.css: the places above it in grey, each a link, a chevron
// between them, and the page itself last in ink. It is a navigation landmark of its own.

/** One place on the trail. */
export interface BreadcrumbItem {
  /** What it is called: words, or an icon named for a screen reader (`aria-label`). */
  title: React.ReactNode
  /** Where it is: the address of an `<a>`. */
  href?: string | undefined
  /** The router's link, drawn in the `<a>`'s place, so going there stays the router's. */
  render?: useRender.RenderProp | undefined
}

export interface BreadcrumbProps {
  /** The places from the top down; the last is the page one is on, and is no link. */
  items: readonly BreadcrumbItem[]
  /** What stands between two places: a chevron unless given. */
  separator?: React.ReactNode | undefined
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

export function Breadcrumb(props: BreadcrumbProps) {
  const { items, separator = <ChevronRight />, className } = props
  const labels = useLabels()
  return (
    <nav aria-label={labels.breadcrumb} className={clsx('wren-breadcrumb', className)}>
      <ol className="wren-breadcrumb-list">
        {items.map((place, at) => {
          const page = at === items.length - 1
          return (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: a place is its depth on the trail, which is never reordered
              key={at}
              aria-current={page ? 'page' : undefined}
              className={clsx('wren-breadcrumb-item', page && 'wren-breadcrumb-page')}
            >
              {page ? (
                place.title
              ) : (
                <>
                  {place.href || place.render ? <PlaceLink place={place} /> : place.title}
                  <span aria-hidden="true" className="wren-breadcrumb-separator">
                    {separator}
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** A place above the page: an `<a>` to `href`, or the router's link given as `render`, with what that was given. */
function PlaceLink({ place }: { place: BreadcrumbItem }) {
  return useRender({
    defaultTagName: 'a',
    render: place.render,
    props: {
      ...(place.href !== undefined && { href: place.href }),
      className: 'wren-breadcrumb-link',
      children: place.title,
    },
  })
}

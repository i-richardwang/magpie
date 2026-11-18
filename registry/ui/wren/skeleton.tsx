import { clsx } from 'clsx'

import type { SkeletonProps } from '../contract/skeleton'

// Placeholders, drawn by styles/wren/components/skeleton.css: a faint rounded block that
// breathes while content is on its way, and the shapes wren builds from it for what it most
// often stands for: lines of text, its Avatar, its Button. Each is hidden from assistive
// technology; that content is loading is said once, by the region they fill.

/** The contract's Skeleton: one block, as wide as what holds it and 1em tall unless `className` sizes it. */
export function Skeleton({ className }: SkeletonProps) {
  return <span aria-hidden="true" className={clsx('wren-skeleton', className)} />
}

const LINE_SIZES = {
  caption: 'wren-skeleton-line-caption',
  control: 'wren-skeleton-line-control',
  body: 'wren-skeleton-line-body',
  heading: 'wren-skeleton-line-heading',
}

/**
 * Lines of text still loading, each taking exactly one line box of text set at a step of the
 * type scale (`body` unless given), so nothing shifts when the words arrive. Of several, the
 * last stops two thirds of the way, as a paragraph's does. As wide as what holds it.
 */
export function SkeletonText(props: {
  rows?: number | undefined
  size?: keyof typeof LINE_SIZES | undefined
  className?: string | undefined
}) {
  const { rows = 1, size = 'body', className } = props
  return (
    <span aria-hidden="true" className={clsx('wren-skeleton-text', className)}>
      {Array.from({ length: rows }, (_, row) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: rows are told apart by their place alone
          key={row}
          className={clsx('wren-skeleton wren-skeleton-line', LINE_SIZES[size])}
        />
      ))}
    </span>
  )
}

/** wren's Avatar still loading, at its size and in its shape. */
export function SkeletonAvatar({ className }: { className?: string | undefined }) {
  return <span aria-hidden="true" className={clsx('wren-skeleton wren-skeleton-avatar', className)} />
}

const BUTTON_SIZES = {
  sm: 'wren-skeleton-button-sm',
  md: 'wren-skeleton-button-md',
}

/** wren's Button still loading, at its height (`md` unless given), and square where it is only an icon. */
export function SkeletonButton(props: {
  size?: keyof typeof BUTTON_SIZES | undefined
  icon?: boolean | undefined
  className?: string | undefined
}) {
  const { size = 'md', icon = false, className } = props
  return (
    <span
      aria-hidden="true"
      className={clsx(
        'wren-skeleton wren-skeleton-button',
        BUTTON_SIZES[size],
        icon && 'wren-skeleton-button-icon',
        className,
      )}
    />
  )
}

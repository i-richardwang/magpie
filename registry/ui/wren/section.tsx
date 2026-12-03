import { clsx } from 'clsx'
import { useId, useRef } from 'react'

import { useHandFocus } from '../contract/focus'
import type { FrameContent } from '../contract/frame'
import { frame } from '../contract/frame'
import { useLabels } from '../contract/labels'
import type { Retry, SectionContent, SectionEmptyProps, SectionProps } from '../contract/section'
import { SectionOutline, useSectionHeading } from '../contract/section'
import { Button } from './button'

// A section, drawn by styles/wren/components/section.css: a faint tray with its title, a line
// under it and its controls at its head, holding a card on the page's ground, inset 3px from
// the tray's sides and foot, with what the section holds. The card is a framed surface
// (docs/contract.md, Frames); inside another, the section is a titled group, its tray and card
// let go.

/** How the card holds what it holds, and so how its frame holds it; rows need no class of their own. */
const CONTENT: Record<SectionContent, { frame: FrameContent; className?: string }> = {
  rows: { frame: 'rows' },
  figure: { frame: 'inset', className: 'wren-section-figure' },
  table: { frame: 'rows', className: 'wren-section-table' },
}

/**
 * Rows run edge to edge in the card and keep the section's inset themselves; a figure is inset
 * 16px; a Table is clipped to the card's corners.
 */
export function Section(props: SectionProps) {
  const { title, description, actions, variant, failure, children } = props
  const titleId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const { Heading, inner } = useSectionHeading()
  const content = failure ? CONTENT.rows : CONTENT[props.content ?? 'rows']
  return (
    <section aria-labelledby={titleId} className="wren-section">
      <header className="wren-section-header">
        <div className="wren-section-heading">
          <Heading
            ref={heading}
            id={titleId}
            className={clsx('wren-section-title', variant === 'danger' && 'wren-section-title-danger')}
          >
            {title}
          </Heading>
          {description && <p className="wren-section-description">{description}</p>}
        </div>
        {actions && <div className="wren-section-actions">{actions}</div>}
      </header>
      <div {...frame(content.frame)} className={clsx('wren-section-card', content.className)}>
        {failure ? (
          <SectionFailure {...failure} heading={heading} />
        ) : (
          <SectionOutline value={inner}>{children}</SectionOutline>
        )}
      </div>
    </section>
  )
}

/** The one quiet line a card says in place of what it does not have, where it would start. */
export function SectionEmpty({ children }: SectionEmptyProps) {
  return <p className="wren-section-empty">{children}</p>
}

/**
 * In place of what could not be read, on the empty line's footing: that it could not be, and at
 * the line's end the button that reads it again, at work while it does. Once it is read, the
 * button goes, and where it held the focus the section's title takes it.
 */
function SectionFailure({
  onRetry,
  retrying,
  heading,
}: Retry & { heading: React.RefObject<HTMLHeadingElement | null> }) {
  const labels = useLabels()
  const retry = useHandFocus(heading)
  return (
    <div className="wren-section-failure">
      <p className="wren-section-empty">{labels.readFailed}</p>
      <Button ref={retry} size="sm" loading={retrying} onClick={onRetry}>
        {labels.retry}
      </Button>
    </div>
  )
}

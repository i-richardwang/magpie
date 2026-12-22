import { clsx } from 'clsx'
import { useId, useRef } from 'react'

import { useHandFocus } from '../contract/focus'
import { useLabels } from '../contract/labels'
import type { Retry, SectionContent, SectionEmptyProps, SectionProps } from '../contract/section'
import { SectionOutline, useSectionBody, useSectionHeading } from '../contract/section'
import { Button } from './button'

// A section, drawn by styles/wren/components/section.css: a faint tray with its title, a line
// under it and its controls at its head, holding a card on the page's ground, inset 3px from
// the tray's sides and foot. What the section holds stands in a body that fills the card, the
// frame of what it holds (docs/contract.md, Frames), which fades while that is read again;
// inside another frame, the section is a titled group, its tray and card let go.

/** How the body holds what it holds; rows, which run to its edges, need no class of their own. */
const CONTENT: Partial<Record<SectionContent, string>> = {
  figure: 'wren-section-figure',
  table: 'wren-section-table',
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
  const { content, body } = useSectionBody(props)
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
      <div className="wren-section-card">
        <div {...body} className={clsx('wren-section-body', CONTENT[content])}>
          {failure ? (
            <SectionFailure {...failure} heading={heading} />
          ) : (
            <SectionOutline value={inner}>{children}</SectionOutline>
          )}
        </div>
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

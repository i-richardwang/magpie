import { clsx } from 'clsx'
import { useId, useRef } from 'react'

import { useHandFocus } from '../contract/focus'
import { useLabels } from '../contract/labels'
import type { Retry, SectionContent, SectionEmptyProps, SectionProps } from '../contract/section'
import { SectionOutline, useSectionBody, useSectionHeading } from '../contract/section'
import { Button } from './button'

// A section, drawn by styles/laper2/components/section.css as Laper's settings section: its
// title and the line under it, with its controls at their end, 4px in and 8px over a raised
// plaque, 24px round. What the section holds stands in a body that fills the plaque, the frame
// of what it holds (docs/contract.md, Frames), which fades while that is read again; inside
// another frame, the section is a titled group, its plaque let go.

/** How the body holds what it holds; rows and a table, which run to its edges, need no class of their own. */
const CONTENT: Partial<Record<SectionContent, string>> = { figure: 'laper2-section-figure' }

/**
 * Rows run edge to edge on the plaque and keep their own inset, as Laper's settings rows do; a
 * figure is inset 16px, as Laper's design exhibits are; a Table is clipped to the plaque's
 * corners.
 */
export function Section(props: SectionProps) {
  const { title, description, actions, variant, failure, children } = props
  const titleId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const { Heading, inner } = useSectionHeading()
  const { content, body } = useSectionBody(props)
  return (
    <section aria-labelledby={titleId} className="laper2-section">
      <header className="laper2-section-header">
        <div className="laper2-section-heading">
          <Heading
            ref={heading}
            id={titleId}
            className={clsx('laper2-section-title', variant === 'danger' && 'laper2-section-title-danger')}
          >
            {title}
          </Heading>
          {description && <p className="laper2-section-description">{description}</p>}
        </div>
        {actions && <div className="laper2-section-actions">{actions}</div>}
      </header>
      <div className="laper2-section-card">
        <div {...body} className={clsx('laper2-section-body', CONTENT[content])}>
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

/** The one quiet line the plaque says in place of what it does not have, where a row's words would start. */
export function SectionEmpty({ children }: SectionEmptyProps) {
  return <p className="laper2-section-empty">{children}</p>
}

/**
 * In place of what could not be read, as Laper's Assets say it: that it could not be, quietly,
 * and at the line's end a small secondary button that reads it again, at work while it does.
 * Once it is read, the button goes, and where it held the focus the section's title takes it.
 */
function SectionFailure({
  onRetry,
  retrying,
  heading,
}: Retry & { heading: React.RefObject<HTMLHeadingElement | null> }) {
  const labels = useLabels()
  const retry = useHandFocus(heading)
  return (
    <div className="laper2-section-failure">
      <p className="laper2-section-empty">{labels.readFailed}</p>
      <Button ref={retry} size="sm" loading={retrying} onClick={onRetry}>
        {labels.retry}
      </Button>
    </div>
  )
}

import type { EmptyProps } from '../contract/empty'

/**
 * The contract's Empty, drawn as Laper's cards say what they do not have (SectionEmpty): set
 * where the content would start, in the card's gutter, at a card's caption size. The title in
 * ink over a grey line, an icon above them in the faintest ink, and the way forward under them.
 */
export function Empty(props: EmptyProps) {
  const { title, description, icon, className = '', children } = props
  return (
    <div className={`flex flex-col items-start gap-3 px-6 py-8 text-caption ${className}`}>
      {icon && (
        <span
          aria-hidden="true"
          className="flex size-5 shrink-0 items-center justify-center text-ink-3 [&>svg]:size-full"
        >
          {icon}
        </span>
      )}
      <div className="flex flex-col gap-0.5">
        <p className="font-medium">{title}</p>
        {description && <p className="text-ink-2">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  )
}

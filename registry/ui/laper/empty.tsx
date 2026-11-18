import type { EmptyProps } from '../contract/empty'

/**
 * The contract's Empty, drawn as Laper's EmptyState (its md size: the Trash's empty panel, a
 * market with nothing in it): a centred stack in a gutter of 24px by 40px, the mark on top,
 * the title under it in ink, the line under that in grey at a relaxed leading, no wider than
 * 320px, and the way forward under them all. It rises into place as it arrives (empty-rise).
 *
 * Laper's mark is its own animated drawing, 256px by 192px; here the caller's icon stands in
 * that place, at 32px, the size Laper gives a lone mark over centred words (its sign-in
 * cards), in the faintest ink, the grey Laper's drawings are in. A 192px frame round a 32px
 * mark would only be blank.
 *
 * A card's own "nothing here" is a SectionEmpty: Laper's settings cards' one grey line.
 */
export function Empty(props: EmptyProps) {
  const { title, description, icon, className = '', children } = props
  return (
    <div
      className={`empty-rise flex w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center ${className}`}
    >
      {icon && (
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center text-ink-3 [&>svg]:size-full"
        >
          {icon}
        </span>
      )}
      <div className="text-title font-medium text-ink">{title}</div>
      {description && <p className="max-w-80 text-caption leading-relaxed text-ink-2">{description}</p>}
      {children && <div className="mt-1 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  )
}

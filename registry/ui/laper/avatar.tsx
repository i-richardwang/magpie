// Who is signed in, drawn as Laper draws its user: a round disc with their initials.

/**
 * How big a disc is, as Laper's: 36px on the sidebar's account card (40px once the sidebar is
 * folded to its icons), 40px in the account menu's header and the drawer's account row.
 */
const AVATAR_SIZE = { card: 'size-9 collapsed:size-10', lg: 'size-10' }

/** A round disc holding someone's initials, in the selected grey. */
export function Avatar(props: { size: keyof typeof AVATAR_SIZE; children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-selected text-caption font-semibold text-ink select-none ${AVATAR_SIZE[props.size]}`}
    >
      {props.children}
    </span>
  )
}

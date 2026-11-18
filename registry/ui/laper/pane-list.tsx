import { staggered } from './motion'

/** The items of a side panel, as Laper's leaderboard: one under another, a faint line under each. */
export function PaneList({ children }: { children: React.ReactNode }) {
  return <ul>{children}</ul>
}

/**
 * An item of a PaneList, as a leaderboard entry: py-4, its name (14px semibold), then what it
 * holds, and under the pointer the leaderboard row's faint light. Laper's entries start with a
 * rank and an avatar 12px in, with a quiet line under the name; these have neither, so they
 * keep the panel's gutter and line up with its title, and the quiet line sits at the end of
 * the name's, so an entry is no taller than what it holds (D25).
 */
export function PaneItem(props: {
  title: React.ReactNode
  description?: React.ReactNode | undefined
  index: number
  children?: React.ReactNode | undefined
}) {
  return (
    <li
      style={staggered(props.index)}
      className="rise page-body border-b border-line-soft py-4 transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-faint"
    >
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <p className="truncate text-title leading-tight font-semibold">{props.title}</p>
        {props.description && <p className="min-w-0 truncate text-caption text-ink-2">{props.description}</p>}
      </div>
      {props.children && <div className="mt-3">{props.children}</div>}
    </li>
  )
}

/** What a PaneItem holds when it has nothing to show: where what it shows would be, a grey line saying what is wrong, and at its end the action that leads to where it is put right. */
export function PaneUnavailable({ status, action }: { status: React.ReactNode; action: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-caption text-ink-2">{status}</p>
      {action}
    </div>
  )
}

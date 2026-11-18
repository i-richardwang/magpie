import { staggered } from './motion'
import { Skeleton } from './skeleton'

/**
 * A panel's papers side by side, as Laper's script, novel and community lists lay out their
 * cards: a paper's width each, as many to a line as fit, 16px apart and 24px from md, centred
 * on a phone and from the start beyond it, in the panel's gutter.
 */
export function PaperGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-body grid grid-cols-[repeat(auto-fill,var(--container-paper))] justify-center gap-4 pt-4 pb-(--page-foot) md:justify-start md:gap-6 md:pt-6">
      {children}
    </div>
  )
}

/**
 * One card of a PaperGrid, as Laper's script card: a sheet a paper's width (--container-paper)
 * and at least as tall as A4 is to it, on two sheets tilted under it (-1.5° and 0.8°). Its
 * title (14px, two lines at most), a quiet line 8px under it where Laper's logline stands (one
 * line, cut short at its end), then what it holds; it grows past A4 when what it holds is
 * longer. It is wider than Laper's and has no binding down its left edge, as a name and the
 * meters under it need the width (D26); it opens nothing, so it stays still under the pointer
 * (D24).
 */
export function Paper(props: {
  title: React.ReactNode
  description?: React.ReactNode | undefined
  index: number
  children: React.ReactNode
}) {
  return (
    <article
      style={staggered(props.index)}
      className="rise relative flex min-h-[calc(var(--container-paper)*1.41421)] w-paper flex-col"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -rotate-[1.5deg] rounded-sm border border-line bg-card shadow-sm"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 rotate-[0.8deg] rounded-sm border border-line bg-card shadow-sm"
      />
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-sm border border-line bg-card p-4">
        <h3 className="line-clamp-2 text-title leading-snug font-semibold">{props.title}</h3>
        {props.description && (
          <p className="mt-2 truncate text-caption leading-relaxed text-ink-2">{props.description}</p>
        )}
        <div className="mt-4 flex flex-1 flex-col">{props.children}</div>
      </div>
    </article>
  )
}

/**
 * A Paper while what it holds is read: its title, its line and its content held, the title by a
 * 16px bar most of the paper's width and the line by a 12px one, as Laper's script card skeleton.
 */
export function PaperSkeleton({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="contents">
      <Paper index={index} title={<Skeleton className="h-4 w-5/6" />} description={<Skeleton className="h-3 w-1/2" />}>
        {children}
      </Paper>
    </div>
  )
}

/**
 * What a Paper holds when it has nothing to show: in what is left of the paper, centred, a
 * grey line saying what is wrong, and under it the action that leads to where it is put right.
 */
export function PaperUnavailable({ status, action }: { status: React.ReactNode; action: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
      <p className="text-caption text-ink-2">{status}</p>
      {action}
    </div>
  )
}

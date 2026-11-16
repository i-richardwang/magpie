import { Tooltip } from './tooltip'

// The few controls floating over a drawing, as Laper's canvas toolbar floats over its boards
// (fit, zoom out, zoom in): each an icon, named in a tip.

/** Laper's canvas toolbar: 44px high on 24px corners, the page's colour in a faint edge, shadow-md, its buttons 2px apart. Where it floats is the caller's. */
export function Toolbar(props: { 'aria-label': string; className?: string; children: React.ReactNode }) {
  return (
    <div
      role="toolbar"
      aria-label={props['aria-label']}
      className={`flex h-11 items-center gap-0.5 rounded-2xl border border-line-soft bg-page px-1 shadow-md ${props.className ?? ''}`}
    >
      {props.children}
    </div>
  )
}

/** One of its buttons: a 16px icon inset 6px on 12px corners, lit in the hover grey over 200ms, its name in a tip under it. */
export function ToolbarButton(props: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Tooltip content={props.label} side="bottom">
      <button
        type="button"
        aria-label={props.label}
        onClick={props.onClick}
        className="flex rounded-xl p-1.5 text-ink transition-colors duration-(--duration-quick) ease-standard hover:bg-hover"
      >
        {props.children}
      </button>
    </Tooltip>
  )
}

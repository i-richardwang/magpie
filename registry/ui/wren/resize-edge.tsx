import { clsx } from 'clsx'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

// The edge a panel is made wider or narrower by, drawn by styles/wren/components/resize-edge.css:
// the sidebar's and a SplitPage's side panel's.

/** How far one press of an arrow key moves the edge, and with Shift held or a Page key. */
const STEP = { key: 10, fast: 50 }

export interface ResizeEdgeProps {
  /** What it is called, naming the panel it resizes. */
  label: string
  /** The id of the panel it resizes. */
  controls: string
  /** How wide the panel was made, within its bounds. */
  width: number
  min: number
  max: number
  /**
   * Whether the panel can stand narrower than it was made, held in by a narrow card, so the edge
   * moves from the width it stands at rather than the one it was made.
   */
  heldIn?: boolean | undefined
  /** Which way the panel grows as its edge moves: toward the line's end, or toward its start. */
  grows: 'end' | 'start'
  /** Makes the panel a width, or gives it back its own (`null`). */
  onResize: (width: number | null) => void
  /** Told as a drag starts moving the edge and as it ends. */
  onResizing?: ((resizing: boolean) => void) | undefined
  className?: string | undefined
}

/**
 * A panel's edge: dragged, moved by the arrow keys (with Shift, a larger step), Page Up and
 * Page Down making the panel a larger step wider and narrower, Home and End to its bounds, and
 * given back the panel's own width by a double click. A drag that Escape ends puts it back
 * where it started. It is marked `data-resizing` while it is dragged.
 */
export function ResizeEdge(props: ResizeEdgeProps) {
  const { label, controls, width, min, max, heldIn, grows, onResize, onResizing, className } = props
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const [dragging, setDragging] = useState(false)

  const clamp = (px: number) => Math.min(max, Math.max(min, px))

  /** The width the edge moves from. */
  const from = (edge: HTMLElement) => (heldIn ? edge.parentElement?.offsetWidth || width : width)

  /** The panel's growth for a move toward the line's end: +1 or -1, as the page's direction has it. */
  const sign = () => (grows === 'end' ? 1 : -1) * (document.dir === 'rtl' ? -1 : 1)

  const end = (keep: boolean) => {
    const session = drag.current
    if (!session) return
    drag.current = null
    setDragging(false)
    onResizing?.(false)
    if (!keep) onResize(session.from)
  }

  const cancel = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape' && drag.current) end(false)
  })
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => cancel(event)
    document.addEventListener('keydown', onKeyDown, true)
    return () => document.removeEventListener('keydown', onKeyDown, true)
  }, [])

  return (
    <hr
      tabIndex={0}
      aria-label={label}
      aria-controls={controls}
      aria-orientation="vertical"
      aria-valuenow={width}
      aria-valuemin={min}
      aria-valuemax={max}
      data-resizing={dragging || undefined}
      className={clsx('wren-resize-edge', className)}
      onPointerDown={(event) => {
        if (event.button !== 0) return
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        drag.current = { x: event.clientX, from: from(event.currentTarget), moved: false }
      }}
      onPointerMove={(event) => {
        const session = drag.current
        if (!session) return
        const offset = event.clientX - session.x
        if (!session.moved) {
          if (Math.abs(offset) < 3) return
          session.moved = true
          setDragging(true)
          onResizing?.(true)
        }
        onResize(clamp(session.from + offset * sign()))
      }}
      onPointerUp={() => end(true)}
      onLostPointerCapture={() => end(true)}
      onPointerCancel={() => end(false)}
      onDoubleClick={() => onResize(null)}
      onKeyDown={(event) => {
        const step = event.shiftKey || event.key.startsWith('Page') ? STEP.fast : STEP.key
        const at = from(event.currentTarget)
        const next: Record<string, number> = {
          ArrowRight: at + step * sign(),
          ArrowLeft: at - step * sign(),
          PageUp: at + step,
          PageDown: at - step,
          Home: min,
          End: max,
        }
        const to = next[event.key]
        if (to === undefined) return
        event.preventDefault()
        onResize(clamp(to))
      }}
    />
  )
}

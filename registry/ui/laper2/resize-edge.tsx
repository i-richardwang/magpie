import { clsx } from 'clsx'

import type { ResizeEdgeProps } from '../contract/resize-edge'
import { useResizeEdge } from '../contract/resize-edge'

// The edge a panel is made wider or narrower by, drawn by styles/laper2/parts/resize-edge.css:
// the sidebar's and a SplitPage's side panel's.

export function ResizeEdge(props: ResizeEdgeProps) {
  return <hr {...useResizeEdge(props)} className={clsx('laper2-resize-edge', props.className)} />
}

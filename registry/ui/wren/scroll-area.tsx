import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import { clsx } from 'clsx'

import type { ScrollAreaProps as ContractProps } from '../contract/scroll-area'

// Where content scrolls inside the page, drawn by styles/wren/components/scroll-area.css: the
// browser's own scrolling under a thin scrollbar of wren's, unseen until the pointer is over
// the area or it scrolls. Scrolling down, its content is let narrow below its widest line,
// rather than taking Base UI's `fit-content`: something wide that cannot break (a `<pre>`)
// would otherwise widen the area past what holds it. Scrolling across, its content keeps
// Base UI's `fit-content`, the width it scrolls through.

const CONTENT_WIDTH = { y: { minWidth: 0 }, x: undefined }

const ORIENTATION = { y: 'vertical', x: 'horizontal' } as const

/**
 * The contract's ScrollArea; wren's `axis`, which way it scrolls: down, as a page or a list
 * does, or across, as a wide table does (`fade` is down's); and Base UI's
 * `overflowEdgeThreshold`: how far its content is scrolled from an end before that end is
 * marked as having more past it (`data-overflow-y-start`, `data-overflow-y-end`), for what a
 * style draws by those marks.
 */
export type ScrollAreaProps = ContractProps &
  Pick<BaseScrollArea.Root.Props, 'overflowEdgeThreshold'> & {
    /** `y` unless given. */
    axis?: 'y' | 'x'
  }

export function ScrollArea(props: ScrollAreaProps) {
  const { axis = 'y', fade = false, className, overflowEdgeThreshold, children } = props
  return (
    <BaseScrollArea.Root className={clsx('wren-scroll-area', className)} overflowEdgeThreshold={overflowEdgeThreshold}>
      <BaseScrollArea.Viewport className={clsx('wren-scroll-area-viewport', fade && 'wren-scroll-area-fade')}>
        <BaseScrollArea.Content style={CONTENT_WIDTH[axis]}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation={ORIENTATION[axis]} className="wren-scroll-area-scrollbar">
        <BaseScrollArea.Thumb className="wren-scroll-area-thumb" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}

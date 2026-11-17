import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import { clsx } from 'clsx'

import type { ScrollAreaProps } from '../contract/scroll-area'

// Where content scrolls inside the page, drawn by styles/wren/components/scroll-area.css: the
// browser's own scrolling under a thin scrollbar of wren's, unseen until the pointer is over
// the area or it scrolls. Its content is let narrow below its widest line, rather than taking
// Base UI's `fit-content`: something wide that cannot break (a `<pre>`) would otherwise widen
// the area past what holds it.

const CONTENT_WIDTH = { minWidth: 0 }

export function ScrollArea({ children, fade = false, className }: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root className={clsx('wren-scroll-area', className)}>
      <BaseScrollArea.Viewport className={clsx('wren-scroll-area-viewport', fade && 'wren-scroll-area-fade')}>
        <BaseScrollArea.Content style={CONTENT_WIDTH}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar className="wren-scroll-area-scrollbar">
        <BaseScrollArea.Thumb className="wren-scroll-area-thumb" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}

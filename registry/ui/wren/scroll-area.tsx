import { ScrollArea as BaseScrollArea } from '@base-ui/react/scroll-area'
import { clsx } from 'clsx'

import type { ScrollAreaProps } from '../contract/scroll-area'
import { useScrollName } from '../contract/scroll-area'

// Where content scrolls inside the page, drawn by styles/wren/components/scroll-area.css: the
// browser's own scrolling under a thin scrollbar of wren's, unseen until the pointer is over
// the area or it scrolls. Scrolling down, its content is let narrow below its widest line,
// rather than taking Base UI's `fit-content`: something wide that cannot break (a `<pre>`)
// would otherwise widen the area past what holds it. Scrolling across, its content keeps
// Base UI's `fit-content`, the width it scrolls through.

const CONTENT_WIDTH = { vertical: { minWidth: 0 }, horizontal: undefined }

/** The contract's ScrollArea. */
export function ScrollArea(props: ScrollAreaProps) {
  const { orientation = 'vertical', fade = false, scrollRestoration = false, className, children } = props
  const scrollName = useScrollName()
  return (
    <BaseScrollArea.Root className={clsx('wren-scroll-area', className)}>
      <BaseScrollArea.Viewport
        {...(scrollRestoration ? scrollName : undefined)}
        className={clsx('wren-scroll-area-viewport', fade && 'wren-scroll-area-fade')}
      >
        <BaseScrollArea.Content style={CONTENT_WIDTH[orientation]} className="wren-scroll-area-content">
          {children}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar orientation={orientation} className="wren-scroll-area-scrollbar">
        <BaseScrollArea.Thumb className="wren-scroll-area-thumb" />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  )
}

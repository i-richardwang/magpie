import { useRender } from '@base-ui/react/use-render'
import { isValidElement } from 'react'

import type { TruncateProps } from '../contract/truncate'
import { TruncateRoot, truncateProps, useWraps } from '../contract/truncate'
import { TextLink } from './text-link'
import { TooltipCard } from './tooltip'

/**
 * The contract's Truncate: its words cut short with an ellipsis where they run past their line
 * (or `lines`), shown whole in laper's tooltip while they are, on a line each. In a
 * TruncateTrigger, its tooltip shows them. Words that are one TextLink (a name in a table's row
 * that opens its detail) are cut in the link itself, so the ellipsis is drawn in its colour, and
 * its own ring runs round what of it shows (truncate-words). Other elements may draw no element
 * of their own (a Combobox's value), so their words are held as any are.
 */
export function Truncate({ children, lines = 1 }: TruncateProps) {
  const wraps = useWraps()
  const one = isValidElement(children) && children.type === TextLink
  const words = useRender({
    defaultTagName: 'span',
    render: one ? children : undefined,
    props: {
      ...truncateProps(lines, wraps !== false),
      'data-truncate-one': one ? '' : undefined,
      style: lines > 1 ? ({ '--lines': lines } as React.CSSProperties) : undefined,
      className: 'truncate-words',
      children,
    },
  })
  return wraps === null ? <TruncateTrigger wraps>{words}</TruncateTrigger> : words
}

/**
 * A control holding a Truncate among its other parts (an icon, a chevron), or what holds several
 * (a card, a row), which shows the Truncates' words whole while they are cut: the tooltip opens
 * from the whole of it, under the pointer and on the keyboard's focus. Where nothing can hover,
 * the words wrap whole if it `wraps` (TruncateRoot's). It passes on the props and the ref it is
 * handed.
 */
export function TruncateTrigger(props: Omit<React.ComponentProps<typeof TruncateRoot>, 'card'>) {
  return (
    <TruncateRoot
      {...props}
      card={(words, anchor) => (
        <TooltipCard anchor={anchor}>
          {words.map((line, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the lines are places in the card, in the order of the words cut
            <span key={index}>{line}</span>
          ))}
        </TooltipCard>
      )}
    />
  )
}

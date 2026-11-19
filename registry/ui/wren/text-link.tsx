import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { TextLinkProps } from '../contract/text-link'

/**
 * A link in what is read, drawn by styles/wren/components/text-link.css: in the link colour in
 * running text; a name in a table's cell that opens its detail keeps the cell's ink.
 */
export function TextLink(props: TextLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'wren-text-link' }, rest),
  })
}

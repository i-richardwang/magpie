import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { TextLinkProps } from '../contract/text-link'

/**
 * A link in what is read, drawn by styles/wren/components/text-link.css: a name in a table's
 * cell that opens its detail, in the words' own colour, underlined under the pointer.
 */
export function TextLink(props: TextLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'wren-text-link' }, rest),
  })
}

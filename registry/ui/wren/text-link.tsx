import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { TextLinkProps } from '../contract/text-link'

/**
 * A link in what is read, drawn by styles/wren/components/text-link.css: in the link colour in
 * running text; in the ink of what holds it where that keeps it so (a name in a table's row that
 * opens its detail), underlined under the pointer.
 */
export function TextLink(props: TextLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'wren-text-link' }, rest),
  })
}

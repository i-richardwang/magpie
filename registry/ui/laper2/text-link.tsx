import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { TextLinkProps } from '../contract/text-link'

/**
 * A link in what is read, drawn by styles/laper2/components/text-link.css as Laper sets its
 * links in text: in the brand, underlined under the pointer, in the type around it.
 */
export function TextLink(props: TextLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'laper2-text-link' }, rest),
  })
}

import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { TextLinkProps } from '../contract/text-link'

/**
 * A link in what is read, as Laper sets its inline links (a doc's "Let us know", "Back to
 * docs"): in the brand's colour, underlined under the pointer, in the type around it.
 */
export function TextLink(props: TextLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'cursor-pointer text-brand hover:underline' }, rest),
  })
}

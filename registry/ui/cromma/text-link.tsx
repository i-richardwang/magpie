import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import type { TextLinkProps } from '../contract/text-link'

/**
 * A link in what is read, drawn by styles/cromma/components/text-link.css as CrommaCode sets one in
 * a reply: in a blue of its own over a thin line, in the type around it.
 */
export function TextLink(props: TextLinkProps) {
  const { render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: 'cromma-text-link' }, rest),
  })
}
